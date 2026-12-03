import type {
  AuditActivityDto,
  InvitationCreateInput,
  InvitationDto,
  MemberDto,
  MemberUpdateInput,
  MembershipDto,
  Permission,
  StoreCreateInput,
  StoreDto,
  StoreOverviewDto,
  StoreSummaryDto,
  StoreUpdateInput,
} from "@matjarak/shared";
import { ROLE_LABELS_AR, isPermission } from "@matjarak/shared";
import { Injectable } from "@nestjs/common";
import type { Prisma, Store, StoreInvitation, StoreMember, User } from "@prisma/client";
import { randomBytes, randomUUID } from "node:crypto";
import { Logger } from "nestjs-pino";
import { AuditService } from "../audit/audit.module";
import type { AuthContext, StoreAccessContext } from "../auth/auth.types";
import { MailService } from "../auth/mail.service";
import { AppException } from "../common/app-exception";
import { hashIp, sha256 } from "../common/crypto";
import type { RequestMeta } from "../common/params";
import { env } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";
import { TenantPrismaService } from "../prisma/tenant-prisma.service";
import { effectiveRolePermissions } from "../rbac/membership.mapper";
import { PermissionsService } from "../rbac/rbac.module";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INVITATION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function toStoreSummary(store: Store): StoreSummaryDto {
  return {
    id: store.id,
    name: store.name,
    slug: store.slug,
    currency: store.currency,
    timezone: store.timezone,
    status: store.status,
    createdAt: store.createdAt.toISOString(),
  };
}

function toStoreDto(store: Store, memberCount: number): StoreDto {
  return {
    ...toStoreSummary(store),
    phone: store.phone,
    address: store.address,
    invoicePrefix: store.invoicePrefix,
    lowStockThreshold: store.lowStockThreshold,
    language: store.language === "en" ? "en" : "ar",
    memberCount,
  };
}

function asPermissionList(values: readonly string[]): Permission[] {
  return values.filter(isPermission);
}

function toInvitationDto(invitation: StoreInvitation): InvitationDto {
  return {
    id: invitation.id,
    email: invitation.email,
    role: invitation.role as InvitationDto["role"],
    permissions: asPermissionList(invitation.permissions),
    expiresAt: invitation.expiresAt.toISOString(),
    acceptedAt: invitation.acceptedAt?.toISOString() ?? null,
    revokedAt: invitation.revokedAt?.toISOString() ?? null,
    createdAt: invitation.createdAt.toISOString(),
  };
}

@Injectable()
export class StoresService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenant: TenantPrismaService,
    private readonly permissions: PermissionsService,
    private readonly audit: AuditService,
    private readonly mail: MailService,
    private readonly logger: Logger,
  ) {}

  private ipHash(meta: RequestMeta): string {
    return hashIp(meta.ip, env.JWT_ACCESS_SECRET);
  }

  async listMyMemberships(userId: string): Promise<MembershipDto[]> {
    const members = await this.tenant.run({ userId }, (tx) =>
      tx.storeMember.findMany({
        where: { userId, isActive: true, store: { deletedAt: null } },
        include: { store: true },
        orderBy: { joinedAt: "asc" },
      }),
    );

    const result: MembershipDto[] = [];
    for (const member of members) {
      const effective = await this.permissions.effective(member.role, member.permissions);
      result.push({
        id: member.id,
        storeId: member.storeId,
        role: member.role as MembershipDto["role"],
        grants: member.permissions,
        effectivePermissions: effective,
        isActive: member.isActive,
        joinedAt: member.joinedAt.toISOString(),
        store: toStoreSummary(member.store),
      });
    }
    return result;
  }

  async create(userId: string, input: StoreCreateInput, meta: RequestMeta): Promise<StoreDto> {
    const storeId = randomUUID();
    const slug = `s-${randomUUID().replaceAll("-", "").slice(0, 14)}`;

    const store = await this.tenant.run({ userId, storeId }, async (tx) => {
      const created = await tx.store.create({
        data: {
          id: storeId,
          name: input.name,
          slug,
          currency: input.currency,
          timezone: input.timezone,
        },
      });
      await tx.storeMember.create({
        data: { storeId, userId, role: "owner", permissions: [] },
      });
      await this.audit.record(
        {
          action: "store.created",
          storeId,
          actorUserId: userId,
          actorRole: "owner",
          entityType: "store",
          entityId: storeId,
          ipHash: this.ipHash(meta),
          userAgent: meta.userAgent,
        },
        tx,
      );
      return created;
    });

    return toStoreDto(store, 1);
  }

  async get(userId: string, storeId: string): Promise<StoreDto> {
    return this.tenant.run({ userId, storeId }, async (tx) => {
      const store = await tx.store.findFirst({
        where: { id: storeId, deletedAt: null },
        include: { _count: { select: { members: { where: { isActive: true } } } } },
      });
      if (!store) throw AppException.notFound("STORE_NOT_FOUND");
      return toStoreDto(store, store._count.members);
    });
  }

  async update(
    auth: AuthContext,
    access: StoreAccessContext,
    input: StoreUpdateInput,
    meta: RequestMeta,
  ): Promise<StoreDto> {
    await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      const updated = await tx.store.update({
        where: { id: access.storeId },
        data: {
          ...(input.name !== undefined ? { name: input.name } : {}),
          ...(input.currency !== undefined ? { currency: input.currency } : {}),
          ...(input.timezone !== undefined ? { timezone: input.timezone } : {}),
          ...(input.phone !== undefined ? { phone: input.phone } : {}),
          ...(input.address !== undefined ? { address: input.address } : {}),
          ...(input.invoicePrefix !== undefined ? { invoicePrefix: input.invoicePrefix } : {}),
          ...(input.lowStockThreshold !== undefined ? { lowStockThreshold: input.lowStockThreshold } : {}),
          ...(input.language !== undefined ? { language: input.language } : {}),
        },
      });
      await this.audit.record(
        {
          action: "store.updated",
          storeId: access.storeId,
          actorUserId: auth.userId,
          actorRole: access.role,
          entityType: "store",
          entityId: updated.id,
          ipHash: this.ipHash(meta),
          userAgent: meta.userAgent,
          metadata: { fields: Object.keys(input) },
        },
        tx,
      );
    });
    return this.get(auth.userId, access.storeId);
  }

  async overview(auth: AuthContext, access: StoreAccessContext): Promise<StoreOverviewDto> {
    const data = await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      const store = await tx.store.findFirst({
        where: { id: access.storeId, deletedAt: null },
        include: {
          _count: {
            select: {
              members: { where: { isActive: true } },
              products: { where: { deletedAt: null } },
              customers: { where: { deletedAt: null } },
            },
          },
        },
      });
      if (!store) throw AppException.notFound("STORE_NOT_FOUND");

      const todayRows = await tx.$queryRaw<{ count: number }[]>`
        SELECT count(*)::int AS count
        FROM orders
        WHERE store_id = ${access.storeId}::uuid
          AND created_at >= (date_trunc('day', now() AT TIME ZONE ${store.timezone}) AT TIME ZONE ${store.timezone})
      `;

      return {
        store: toStoreDto(store, store._count.members),
        stats: {
          members: store._count.members,
          products: store._count.products,
          customers: store._count.customers,
          ordersToday: Number(todayRows[0]?.count ?? 0),
        },
      };
    });

    return {
      ...data,
      setup: {
        storeCreated: true,
        emailVerified: auth.emailVerified,
        hasTeam: data.stats.members > 1,
      },
    };
  }

  async recentActivity(auth: AuthContext, access: StoreAccessContext): Promise<AuditActivityDto[]> {
    const rows = await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, (tx) =>
      tx.auditLog.findMany({
        where: { storeId: access.storeId },
        include: { actor: { select: { fullName: true } } },
        orderBy: { createdAt: "desc" },
        take: 8,
      }),
    );
    return rows.map((row) => ({
      id: row.id,
      action: row.action,
      actorName: row.actor?.fullName ?? null,
      actorRole: row.actorRole,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async listMembers(auth: AuthContext, access: StoreAccessContext): Promise<MemberDto[]> {
    return this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      const members = await tx.storeMember.findMany({
        where: { storeId: access.storeId },
        include: { user: true },
        orderBy: [{ role: "asc" }, { joinedAt: "asc" }],
      });
      const roleMap = await this.permissions.rolesWithPermissions();
      return members.map((member) => {
        const effective = effectiveRolePermissions(roleMap, member.role, member.permissions);
        return {
          id: member.id,
          userId: member.userId,
          fullName: member.user.fullName,
          email: member.user.email,
          role: member.role as MemberDto["role"],
          grants: asPermissionList(member.permissions),
          effectivePermissions: effective,
          isActive: member.isActive,
          joinedAt: member.joinedAt.toISOString(),
        };
      });
    });
  }

  async listInvitations(auth: AuthContext, access: StoreAccessContext): Promise<InvitationDto[]> {
    const invitations = await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, (tx) =>
      tx.storeInvitation.findMany({
        where: { storeId: access.storeId },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
    );
    return invitations.map(toInvitationDto);
  }

  async invite(
    auth: AuthContext,
    access: StoreAccessContext,
    input: InvitationCreateInput,
    meta: RequestMeta,
  ): Promise<InvitationDto> {
    if (access.role !== "owner" && input.role === "manager") {
      throw AppException.forbidden("ROLE_ESCALATION");
    }
    if (access.role !== "owner") {
      const allowed = new Set(access.permissions);
      for (const grant of input.permissions) {
        if (!allowed.has(grant)) throw AppException.forbidden("ROLE_ESCALATION");
      }
    }

    const existingUser = await this.prisma.user.findUnique({ where: { email: input.email } });
    if (existingUser) {
      const existingMember = await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, (tx) =>
        tx.storeMember.findUnique({
          where: { storeId_userId: { storeId: access.storeId, userId: existingUser.id } },
          select: { isActive: true },
        }),
      );
      if (existingMember?.isActive) throw AppException.conflict("ALREADY_MEMBER");
    }

    const rawToken = randomBytes(32).toString("base64url");
    const expiresAt = new Date(Date.now() + INVITATION_TTL_MS);

    const invitation = await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      await tx.storeInvitation.updateMany({
        where: {
          storeId: access.storeId,
          email: input.email,
          acceptedAt: null,
          revokedAt: null,
        },
        data: { revokedAt: new Date() },
      });
      const created = await tx.storeInvitation.create({
        data: {
          storeId: access.storeId,
          email: input.email,
          role: input.role,
          permissions: input.permissions,
          tokenHash: sha256(rawToken),
          invitedById: auth.userId,
          expiresAt,
        },
      });
      await this.audit.record(
        {
          action: "member.invited",
          storeId: access.storeId,
          actorUserId: auth.userId,
          actorRole: access.role,
          entityType: "invitation",
          entityId: created.id,
          ipHash: this.ipHash(meta),
          userAgent: meta.userAgent,
          metadata: { role: input.role, grants: input.permissions.length },
        },
        tx,
      );
      return created;
    });

    this.mail.sendInvitation(input.email, access.storeName, auth.fullName, rawToken).catch((error) => {
      this.logger.warn({ err: error, invitationId: invitation.id }, "invitation email failed");
    });

    return toInvitationDto(invitation);
  }

  async acceptInvitation(
    auth: AuthContext,
    rawToken: string,
    meta: RequestMeta,
  ): Promise<{ storeId: string; storeName: string }> {
    const invitation = await this.tenant.run({ userId: auth.userId }, (tx) =>
      tx.storeInvitation.findUnique({ where: { tokenHash: sha256(rawToken) } }),
    );

    if (!invitation) throw AppException.notFound("INVITATION_INVALID");
    if (invitation.revokedAt || invitation.acceptedAt) throw AppException.conflict("INVITATION_INVALID");
    if (invitation.expiresAt <= new Date()) throw AppException.conflict("INVITATION_EXPIRED");
    if (invitation.email.toLowerCase() !== auth.email.toLowerCase()) {
      throw AppException.notFound("INVITATION_INVALID");
    }

    return this.tenant.run({ userId: auth.userId, storeId: invitation.storeId }, async (tx) => {
      const store = await tx.store.findUnique({ where: { id: invitation.storeId } });
      if (!store || store.deletedAt || store.status !== "ACTIVE") {
        throw AppException.notFound("STORE_NOT_FOUND");
      }

      const existing = await tx.storeMember.findUnique({
        where: { storeId_userId: { storeId: invitation.storeId, userId: auth.userId } },
      });
      if (existing?.isActive) throw AppException.conflict("ALREADY_MEMBER");

      const claimed = await tx.storeInvitation.updateMany({
        where: {
          id: invitation.id,
          acceptedAt: null,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
        data: { acceptedAt: new Date() },
      });
      if (claimed.count !== 1) throw AppException.conflict("INVITATION_INVALID");

      if (existing) {
        await tx.storeMember.update({
          where: { id: existing.id },
          data: {
            role: invitation.role,
            permissions: invitation.permissions,
            isActive: true,
            invitedById: invitation.invitedById,
            joinedAt: new Date(),
          },
        });
      } else {
        await tx.storeMember.create({
          data: {
            storeId: invitation.storeId,
            userId: auth.userId,
            role: invitation.role,
            permissions: invitation.permissions,
            invitedById: invitation.invitedById,
          },
        });
      }

      await this.audit.record(
        {
          action: "invitation.accepted",
          storeId: invitation.storeId,
          actorUserId: auth.userId,
          actorRole: invitation.role,
          entityType: "invitation",
          entityId: invitation.id,
          ipHash: this.ipHash(meta),
          userAgent: meta.userAgent,
        },
        tx,
      );

      return { storeId: invitation.storeId, storeName: store.name };
    });
  }

  private async loadMemberForManage(
    tx: Prisma.TransactionClient,
    storeId: string,
    memberId: string,
    actor: AuthContext,
    access: StoreAccessContext,
  ): Promise<StoreMember & { user: User }> {
    if (!UUID_PATTERN.test(memberId)) throw AppException.notFound("MEMBER_NOT_FOUND");
    const target = await tx.storeMember.findFirst({
      where: { id: memberId, storeId },
      include: { user: true },
    });
    if (!target) throw AppException.notFound("MEMBER_NOT_FOUND");
    if (target.role === "owner" || target.userId === actor.userId) throw AppException.forbidden("CANNOT_MODIFY_OWNER");

    if (access.role !== "owner") {
      if (target.role === "manager") throw AppException.forbidden("FORBIDDEN");
    }
    return target;
  }

  async updateMember(
    auth: AuthContext,
    access: StoreAccessContext,
    memberId: string,
    input: MemberUpdateInput,
    meta: RequestMeta,
  ): Promise<MemberDto> {
    if (access.role !== "owner" && input.role !== undefined) {
      throw AppException.forbidden("ROLE_ESCALATION");
    }
    if (input.permissions && access.role !== "owner") {
      const allowed = new Set(access.permissions);
      for (const grant of input.permissions) {
        if (!allowed.has(grant)) throw AppException.forbidden("ROLE_ESCALATION");
      }
    }

    const member = await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      const target = await this.loadMemberForManage(tx, access.storeId, memberId, auth, access);

      const updated = await tx.storeMember.update({
        where: { id: target.id },
        data: {
          ...(input.role !== undefined ? { role: input.role } : {}),
          ...(input.permissions !== undefined ? { permissions: input.permissions } : {}),
          ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        },
        include: { user: true },
      });

      await this.audit.record(
        {
          action: input.isActive === false ? "member.deactivated" : "member.updated",
          storeId: access.storeId,
          actorUserId: auth.userId,
          actorRole: access.role,
          entityType: "member",
          entityId: updated.id,
          ipHash: this.ipHash(meta),
          userAgent: meta.userAgent,
          metadata: {
            fields: Object.keys(input),
            role: updated.role,
            isActive: updated.isActive,
          },
        },
        tx,
      );
      return updated;
    });

    const effective = await this.permissions.effective(member.role, member.permissions);
    return {
      id: member.id,
      userId: member.userId,
      fullName: member.user.fullName,
      email: member.user.email,
      role: member.role as MemberDto["role"],
      grants: asPermissionList(member.permissions),
      effectivePermissions: effective,
      isActive: member.isActive,
      joinedAt: member.joinedAt.toISOString(),
    };
  }

  async deactivateMember(
    auth: AuthContext,
    access: StoreAccessContext,
    memberId: string,
    meta: RequestMeta,
  ): Promise<void> {
    await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      const target = await this.loadMemberForManage(tx, access.storeId, memberId, auth, access);
      if (!target.isActive) return;
      await tx.storeMember.update({ where: { id: target.id }, data: { isActive: false } });
      await this.audit.record(
        {
          action: "member.deactivated",
          storeId: access.storeId,
          actorUserId: auth.userId,
          actorRole: access.role,
          entityType: "member",
          entityId: target.id,
          ipHash: this.ipHash(meta),
          userAgent: meta.userAgent,
        },
        tx,
      );
    });
  }

  roleLabel(role: string): string {
    return ROLE_LABELS_AR[role as keyof typeof ROLE_LABELS_AR] ?? role;
  }
}