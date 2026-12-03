import { SetMetadata } from "@nestjs/common";
import type { Permission } from "@matjarak/shared";

export const IS_PUBLIC_KEY = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const PERMISSION_KEY = "requiredPermission";
export const RequirePermission = (permission: Permission) => SetMetadata(PERMISSION_KEY, permission);

export const PLATFORM_ADMIN_KEY = "platformAdmin";
export const PlatformAdminOnly = () => SetMetadata(PLATFORM_ADMIN_KEY, true);