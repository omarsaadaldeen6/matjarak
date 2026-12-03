import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { jwtVerify } from "jose";
import { AppException } from "../common/app-exception";
import { IS_PUBLIC_KEY } from "../common/decorators";
import { env } from "../config/env";
import { PrismaService } from "../prisma/prisma.service";
import type { AuthContext } from "./auth.types";

const secret = new TextEncoder().encode(env.JWT_ACCESS_SECRET);

@Injectable()
export class AccessTokenGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const header = request.headers.authorization as string | undefined;
    if (!header?.startsWith("Bearer ")) throw AppException.unauthorized();

    let payload: Record<string, unknown>;
    try {
      const result = await jwtVerify(header.slice(7), secret, {
        issuer: "matjarak-api",
        audience: "matjarak-web",
        algorithms: ["HS256"],
      });
      payload = result.payload as Record<string, unknown>;
    } catch {
      throw AppException.unauthorized("TOKEN_INVALID");
    }

    const userId = typeof payload.sub === "string" ? payload.sub : null;
    const sessionId = typeof payload.sid === "string" ? payload.sid : null;
    if (!userId || !sessionId || payload.typ !== "access") {
      throw AppException.unauthorized("TOKEN_INVALID");
    }

    const session = await this.prisma.session.findFirst({
      where: {
        id: sessionId,
        userId,
        revokedAt: null,
        expiresAt: { gt: new Date() },
      },
      include: { user: true },
    });

    if (!session || session.user.status !== "ACTIVE") {
      throw AppException.unauthorized();
    }

    if (Date.now() - session.lastUsedAt.getTime() > 60_000) {
      this.prisma.session
        .update({ where: { id: session.id }, data: { lastUsedAt: new Date() } })
        .catch(() => undefined);
    }

    const auth: AuthContext = {
      userId: session.userId,
      sessionId: session.id,
      email: session.user.email,
      fullName: session.user.fullName,
      platformRole: session.user.platformRole,
      emailVerified: session.user.emailVerifiedAt !== null,
    };
    request.auth = auth;
    return true;
  }
}