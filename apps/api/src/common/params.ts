import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { AuthContext, StoreAccessContext } from "../auth/auth.types";

export const CurrentAuth = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthContext => {
  const request = ctx.switchToHttp().getRequest();
  return request.auth as AuthContext;
});

export interface RequestMeta {
  ip: string;
  userAgent: string | null;
  requestId: string;
}

export const Meta = createParamDecorator((_data: unknown, ctx: ExecutionContext): RequestMeta => {
  const request = ctx.switchToHttp().getRequest();
  return {
    ip: String(request.ip ?? request.socket?.remoteAddress ?? "unknown"),
    userAgent: request.headers["user-agent"] ? String(request.headers["user-agent"]).slice(0, 400) : null,
    requestId: String(request.id ?? ""),
  };
});

export const StoreAccess = createParamDecorator((_data: unknown, ctx: ExecutionContext): StoreAccessContext => {
  const request = ctx.switchToHttp().getRequest();
  return request.storeAccess as StoreAccessContext;
});