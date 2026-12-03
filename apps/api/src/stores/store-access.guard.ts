import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Permission } from "@matjarak/shared";
import { AppException } from "../common/app-exception";
import { PERMISSION_KEY } from "../common/decorators";
import type { AuthContext, StoreAccessContext } from "../auth/auth.types";
import { TenantPrismaService } from "../prisma/tenant-prisma.service";
import { PermissionsService } from "../rbac/rbac.module";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

@Injectable()
export class StoreAccessGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tenant: TenantPrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const auth = request.auth as AuthContext | undefined;
    if (!auth) throw AppException.unauthorized();

    const storeId = String(request.params?.storeId ?? "");
    if (!UUID_PATTERN.test(storeId)) throw AppException.notFound("STORE_NOT_FOUND");

    const member = await this.tenant.run({ userId: auth.userId }, (tx) =>
      tx.storeMember.findFirst({
        where: { storeId, userId: auth.userId, isActive: true },
        include: { store: true },
      }),
    );

    if (!member) throw AppException.forbidden("MEMBERSHIP_REQUIRED");
    if (member.store.deletedAt || member.store.status !== "ACTIVE") {
      throw AppException.forbidden("FORBIDDEN", "هذا المتجر موقوف حالياً");
    }

    const permissions = await this.permissions.effective(member.role, member.permissions);
    const required = this.reflector.getAllAndOverride<Permission>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (required && member.role !== "owner" && !permissions.includes(required)) {
      throw AppException.forbidden("FORBIDDEN");
    }

    const access: StoreAccessContext = {
      storeId,
      role: member.role,
      grants: member.permissions,
      permissions,
      storeName: member.store.name,
    };
    request.storeAccess = access;
    return true;
  }
}