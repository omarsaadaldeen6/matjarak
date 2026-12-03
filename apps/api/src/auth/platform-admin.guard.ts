import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { AppException } from "../common/app-exception";
import type { AuthContext } from "./auth.types";

@Injectable()
export class PlatformAdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const auth = request.auth as AuthContext | undefined;
    if (!auth) throw AppException.unauthorized();
    if (auth.platformRole !== "SUPER_ADMIN") throw AppException.forbidden();
    return true;
  }
}