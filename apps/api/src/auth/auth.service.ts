import type { LoginInput, MeResponseDto, MembershipDto, RegisterInput, SessionResponseDto, UserDto } from "@matjarak/shared";
import { Injectable } from "@nestjs/common";
import type { Prisma, User } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { Logger } from "nestjs-pino";
import { AuditService } from "../audit/audit.module";
import { AppException } from "../common/app-exception";
import { hashIp, sha256, truncatedUserAgent } from "../common/crypto";
import { env, refreshTokenTtlMs } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";
import { TenantPrismaService } from "../prisma/tenant-prisma.service";
import { PermissionsService } from "../rbac/rbac.module";
import { toMembershipDto } from "../rbac/membership.mapper";
import { MailService } from "./mail.service";
import { PasswordService } from "./password.service";
import { TokenService } from "./token.service";

interface RequestMeta {
  ip: string;
  userAgent: string | null;
}

export interface SessionResult extends SessionResponseDto {}

class TokenReuseSignal extends Error {}

const RESET_TOKEN_TTL_MS = 30 * 60 * 1000;
const VERIFY_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

function toUserDto(user: User): UserDto {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    emailVerifiedAt: user.emailVerifiedAt?.toISOString() ?? null,
    platformRole: user.platformRole,
    locale: user.locale === "en" ? "en" : "ar",
    createdAt: user.createdAt.toISOString(),
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenant: TenantPrismaService,
    private readonly tokens: TokenService,
    private readonly passwords: PasswordService,
    private readonly mail: MailService,
    private readonly audit: AuditService,
    private readonly permissions: PermissionsService,
    private readonly logger: Logger,
  ) {}

  private async listMemberships(userId: string): Promise<MembershipDto[]> {
    const members = await this.tenant.run({ userId }, (tx) =>
      tx.storeMember.findMany({
        where: { userId, isActive: true, store: { deletedAt: null } },
        include: { store: true },
        orderBy: { joinedAt: "asc" },
      }),
    );
    const result: MembershipDto[] = [];
    for (const member of members) {
      const permissions = await this.permissions.effective(member.role, member.permissions);
      result.push(toMembershipDto(member, permissions));
    }
    return result;
  }

  async register(input: RegisterInput, meta: RequestMeta): Promise<SessionResult> {
    const existing = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existing) throw AppException.conflict("EMAIL_TAKEN");

    const passwordHash = await this.passwords.hashPassword(input.password);
    const refresh = this.tokens.generateRefreshToken();
    const verificationToken = randomBytes(32).toString("base64url");
    const ipHash = hashIp(meta.ip, env.JWT_ACCESS_SECRET);
    const now = new Date();
    const sessionExpiresAt = new Date(now.getTime() + refreshTokenTtlMs);

    const { user, session } = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email: input.email,
          fullName: input.fullName,
          passwordHash,
          locale: input.locale,
        },
      });
      const createdSession = await tx.session.create({
        data: {
          userId: createdUser.id,
          userAgent: truncatedUserAgent(meta.userAgent ?? undefined),
          ipHash,
          expiresAt: sessionExpiresAt,
        },
      });
      await tx.refreshToken.create({
        data: {
          sessionId: createdSession.id,
          tokenHash: refresh.hash,
          expiresAt: sessionExpiresAt,
        },
      });
      await tx.emailVerificationToken.create({
        data: {
          userId: createdUser.id,
          tokenHash: sha256(verificationToken),
          expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
        },
      });
      return { user: createdUser, session: createdSession };
    });

    await this.audit.record({
      action: "auth.register",
      actorUserId: user.id,
      ipHash,
      userAgent: meta.userAgent,
    });

    this.mail.sendVerification(user.email, user.fullName, verificationToken).catch((error) => {
      this.logger.warn({ err: error, userId: user.id }, "verification email failed");
    });

    const accessToken = await this.tokens.signAccessToken(user.id, session.id);
    return {
      accessToken,
      refreshToken: refresh.raw,
      user: toUserDto(user),
      memberships: [],
    };
  }

  async login(input: LoginInput, meta: RequestMeta): Promise<SessionResult> {
    const ipHash = hashIp(meta.ip, env.JWT_ACCESS_SECRET);
    const user = await this.prisma.user.findUnique({ where: { email: input.email } });

    if (!user) {
      await this.passwords.verifyDummy(input.password);
      await this.audit.record({
        action: "auth.login.failed",
        ipHash,
        userAgent: meta.userAgent,
        metadata: { reason: "unknown_email" },
      });
      throw AppException.unauthorized("INVALID_CREDENTIALS");
    }

    if (user.status !== "ACTIVE") {
      throw AppException.forbidden("ACCOUNT_DISABLED");
    }

    const now = new Date();
    if (user.lockedUntil && user.lockedUntil > now) {
      throw AppException.locked("ACCOUNT_LOCKED");
    }

    if (user.lockedUntil && user.lockedUntil <= now) {
      await this.prisma.user.updateMany({
        where: { id: user.id, lockedUntil: { lte: now } },
        data: { failedLoginAttempts: 0, lockedUntil: null },
      });
    }

    const valid = await this.passwords.verifyPassword(user.passwordHash, input.password);
    if (!valid) {
      const nextAttempts = await this.prisma.$transaction(async (tx) => {
        const updated = await tx.user.update({
          where: { id: user.id },
          data: { failedLoginAttempts: { increment: 1 } },
          select: { failedLoginAttempts: true },
        });
        if (updated.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
          await tx.user.update({
            where: { id: user.id },
            data: {
              failedLoginAttempts: 0,
              lockedUntil: new Date(Date.now() + LOCK_DURATION_MS),
            },
          });
        }
        return updated.failedLoginAttempts;
      });
      const shouldLock = nextAttempts >= MAX_FAILED_ATTEMPTS;
      await this.audit.record({
        action: "auth.login.failed",
        actorUserId: user.id,
        ipHash,
        userAgent: meta.userAgent,
        metadata: { reason: "bad_password", locked: shouldLock },
      });
      if (shouldLock) throw AppException.locked("ACCOUNT_LOCKED");
      throw AppException.unauthorized("INVALID_CREDENTIALS");
    }

    const refresh = this.tokens.generateRefreshToken();
    const sessionExpiresAt = new Date(Date.now() + refreshTokenTtlMs);

    const session = await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: user.id },
        data: { failedLoginAttempts: 0, lockedUntil: null, lastLoginAt: new Date() },
      });
      const createdSession = await tx.session.create({
        data: {
          userId: user.id,
          userAgent: truncatedUserAgent(meta.userAgent ?? undefined),
          ipHash,
          expiresAt: sessionExpiresAt,
        },
      });
      await tx.refreshToken.create({
        data: {
          sessionId: createdSession.id,
          tokenHash: refresh.hash,
          expiresAt: sessionExpiresAt,
        },
      });
      return createdSession;
    });

    await this.audit.record({
      action: "auth.login.success",
      actorUserId: user.id,
      ipHash,
      userAgent: meta.userAgent,
    });

    const accessToken = await this.tokens.signAccessToken(user.id, session.id);
    return {
      accessToken,
      refreshToken: refresh.raw,
      user: toUserDto(user),
      memberships: await this.listMemberships(user.id),
    };
  }

  async refresh(rawToken: string, meta: RequestMeta): Promise<SessionResult> {
    const tokenHash = this.tokens.hashToken(rawToken);
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { session: { include: { user: true } } },
    });
    if (!row) throw AppException.unauthorized("TOKEN_INVALID");

    const now = new Date();
    const reuse = row.usedAt !== null || row.revokedAt !== null;
    if (reuse) {
      await this.tokens.revokeSession(row.sessionId, "refresh_reuse");
      await this.audit.record({
        action: "auth.refresh.reuse",
        actorUserId: row.session.userId,
        ipHash: hashIp(meta.ip, env.JWT_ACCESS_SECRET),
        userAgent: meta.userAgent,
      });
      throw AppException.unauthorized("TOKEN_REUSED");
    }

    if (
      row.expiresAt <= now ||
      row.session.revokedAt !== null ||
      row.session.expiresAt <= now ||
      row.session.user.status !== "ACTIVE"
    ) {
      throw AppException.unauthorized("TOKEN_INVALID");
    }

    const next = this.tokens.generateRefreshToken();
    try {
      await this.prisma.$transaction(async (tx) => {
        const rotated = await tx.refreshToken.updateMany({
          where: { id: row.id, usedAt: null, revokedAt: null },
          data: { usedAt: now },
        });
        if (rotated.count !== 1) throw new TokenReuseSignal();
        const created = await tx.refreshToken.create({
          data: {
            sessionId: row.sessionId,
            tokenHash: next.hash,
            expiresAt: new Date(now.getTime() + refreshTokenTtlMs),
          },
        });
        await tx.refreshToken.update({ where: { id: row.id }, data: { replacedById: created.id } });
        await tx.session.update({ where: { id: row.sessionId }, data: { lastUsedAt: now } });
      });
    } catch (error) {
      if (error instanceof TokenReuseSignal) {
        await this.tokens.revokeSession(row.sessionId, "refresh_reuse");
        await this.audit.record({ action: "auth.refresh.reuse", actorUserId: row.session.userId });
        throw AppException.unauthorized("TOKEN_REUSED");
      }
      throw error;
    }

    const accessToken = await this.tokens.signAccessToken(row.session.userId, row.sessionId);
    return {
      accessToken,
      refreshToken: next.raw,
      user: toUserDto(row.session.user),
      memberships: await this.listMemberships(row.session.userId),
    };
  }

  async logout(rawRefreshToken: string, meta: RequestMeta): Promise<void> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: this.tokens.hashToken(rawRefreshToken) },
      select: { sessionId: true, session: { select: { userId: true } } },
    });
    if (!row) return;
    await this.tokens.revokeSession(row.sessionId, "logout");
    await this.audit.record({
      action: "auth.logout",
      actorUserId: row.session.userId,
      ipHash: hashIp(meta.ip, env.JWT_ACCESS_SECRET),
      userAgent: meta.userAgent,
    });
  }

  async forgotPassword(email: string, meta: RequestMeta): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== "ACTIVE") return;

    const rawToken = randomBytes(32).toString("base64url");
    await this.prisma.$transaction(async (tx) => {
      await tx.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      await tx.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash: sha256(rawToken),
          expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        },
      });
    });

    await this.audit.record({
      action: "auth.password_reset.requested",
      actorUserId: user.id,
      ipHash: hashIp(meta.ip, env.JWT_ACCESS_SECRET),
      userAgent: meta.userAgent,
    });

    this.mail.sendPasswordReset(user.email, user.fullName, rawToken).catch((error) => {
      this.logger.warn({ err: error, userId: user.id }, "password reset email failed");
    });
  }

  async resetPassword(rawToken: string, password: string, meta: RequestMeta): Promise<void> {
    const row = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash: sha256(rawToken) },
      include: { user: true },
    });
    if (!row || row.usedAt !== null) throw AppException.unauthorized("TOKEN_INVALID");
    if (row.expiresAt <= new Date()) throw AppException.unauthorized("TOKEN_EXPIRED");

    const passwordHash = await this.passwords.hashPassword(password);
    await this.prisma.$transaction(async (tx) => {
      const consumed = await tx.passwordResetToken.updateMany({
        where: { id: row.id, usedAt: null, expiresAt: { gt: new Date() } },
        data: { usedAt: new Date() },
      });
      if (consumed.count !== 1) throw AppException.unauthorized("TOKEN_INVALID");
      await tx.user.update({
        where: { id: row.userId },
        data: { passwordHash, passwordUpdatedAt: new Date() },
      });
      await tx.passwordResetToken.updateMany({
        where: { userId: row.userId, usedAt: null, id: { not: row.id } },
        data: { usedAt: new Date() },
      });
      await this.tokens.revokeAllUserSessions(row.userId, "password_reset", tx);
    });

    await this.audit.record({
      action: "auth.password_reset.completed",
      actorUserId: row.userId,
      ipHash: hashIp(meta.ip, env.JWT_ACCESS_SECRET),
      userAgent: meta.userAgent,
    });
  }

  async verifyEmail(rawToken: string, meta: RequestMeta): Promise<UserDto> {
    const row = await this.prisma.emailVerificationToken.findUnique({
      where: { tokenHash: sha256(rawToken) },
      include: { user: true },
    });
    if (!row || row.usedAt !== null) throw AppException.unauthorized("TOKEN_INVALID");
    if (row.expiresAt <= new Date()) throw AppException.unauthorized("TOKEN_EXPIRED");

    const user = await this.prisma.$transaction(async (tx) => {
      const consumed = await tx.emailVerificationToken.updateMany({
        where: { id: row.id, usedAt: null, expiresAt: { gt: new Date() } },
        data: { usedAt: new Date() },
      });
      if (consumed.count !== 1) throw AppException.unauthorized("TOKEN_INVALID");
      const updated = row.user.emailVerifiedAt
        ? row.user
        : await tx.user.update({
            where: { id: row.userId },
            data: { emailVerifiedAt: new Date() },
          });
      await tx.emailVerificationToken.updateMany({
        where: { userId: row.userId, usedAt: null, id: { not: row.id } },
        data: { usedAt: new Date() },
      });
      return updated;
    });

    await this.audit.record({
      action: "auth.email.verified",
      actorUserId: user.id,
      ipHash: hashIp(meta.ip, env.JWT_ACCESS_SECRET),
      userAgent: meta.userAgent,
    });

    return toUserDto(user);
  }

  async sendVerification(userId: string, meta: RequestMeta): Promise<void> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw AppException.unauthorized();
    if (user.emailVerifiedAt) return;

    const rawToken = randomBytes(32).toString("base64url");
    await this.prisma.$transaction(async (tx) => {
      await tx.emailVerificationToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() },
      });
      await tx.emailVerificationToken.create({
        data: {
          userId,
          tokenHash: sha256(rawToken),
          expiresAt: new Date(Date.now() + VERIFY_TOKEN_TTL_MS),
        },
      });
    });

    this.mail.sendVerification(user.email, user.fullName, rawToken).catch((error) => {
      this.logger.warn({ err: error, userId }, "verification email failed");
    });

    await this.audit.record({
      action: "auth.email.verification_sent",
      actorUserId: userId,
      ipHash: hashIp(meta.ip, env.JWT_ACCESS_SECRET),
      userAgent: meta.userAgent,
    });
  }

  async me(userId: string): Promise<MeResponseDto> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || user.status !== "ACTIVE") throw AppException.unauthorized();
    return { user: toUserDto(user), memberships: await this.listMemberships(userId) };
  }
}