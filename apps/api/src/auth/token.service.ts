import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { SignJWT } from "jose";
import { randomBytes } from "node:crypto";
import { sha256 } from "../common/crypto";
import { env, accessTokenTtlMs } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";

const secret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);
type PrismaLike = PrismaService | Prisma.TransactionClient;

@Injectable()
export class TokenService {
  constructor(private readonly prisma: PrismaService) {}

  async signAccessToken(userId: string, sessionId: string): Promise<string> {
    const expiresAt = Math.floor((Date.now() + accessTokenTtlMs) / 1000);
    return new SignJWT({ sid: sessionId, typ: "access" })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setSubject(userId)
      .setIssuer("matjarak-api")
      .setAudience("matjarak-web")
      .setIssuedAt()
      .setExpirationTime(expiresAt)
      .sign(secret);
  }

  generateRefreshToken(): { raw: string; hash: string } {
    const raw = randomBytes(48).toString("base64url");
    return { raw, hash: sha256(raw) };
  }

  hashToken(raw: string): string {
    return sha256(raw);
  }

  async revokeSession(sessionId: string, reason: string, client: PrismaLike = this.prisma): Promise<void> {
    const now = new Date();
    await client.session.updateMany({
      where: { id: sessionId, revokedAt: null },
      data: { revokedAt: now, revokedReason: reason },
    });
    await client.refreshToken.updateMany({
      where: { sessionId, revokedAt: null },
      data: { revokedAt: now },
    });
  }

  async revokeAllUserSessions(userId: string, reason: string, client: PrismaLike = this.prisma): Promise<void> {
    const now = new Date();
    const sessions = await client.session.findMany({
      where: { userId, revokedAt: null },
      select: { id: true },
    });
    if (sessions.length === 0) return;
    const ids = sessions.map((s) => s.id);
    await client.session.updateMany({
      where: { id: { in: ids } },
      data: { revokedAt: now, revokedReason: reason },
    });
    await client.refreshToken.updateMany({
      where: { sessionId: { in: ids }, revokedAt: null },
      data: { revokedAt: now },
    });
  }
}