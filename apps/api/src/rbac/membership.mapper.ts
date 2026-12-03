import type { Permission, StoreRole } from "@matjarak/shared";
import { ROLE_PERMISSIONS, isPermission } from "@matjarak/shared";
import type { StoreMember } from "@prisma/client";
import type { MembershipDto } from "@matjarak/shared";

export function effectiveRolePermissions(
  dbRolePermissions: Map<string, string[]>,
  role: string,
  grants: readonly string[] | null | undefined,
): Permission[] {
  const base = dbRolePermissions.get(role) ?? ROLE_PERMISSIONS[role as StoreRole] ?? [];
  const result = new Set<Permission>(base.filter(isPermission));
  for (const grant of grants ?? []) {
    if (isPermission(grant)) result.add(grant);
  }
  return [...result];
}

export function toMembershipDto(
  member: StoreMember & { store: { id: string; name: string; slug: string; currency: string; timezone: string; status: string; createdAt: Date } },
  permissions: Permission[],
): MembershipDto {
  return {
    id: member.id,
    storeId: member.storeId,
    role: member.role as StoreRole,
    grants: member.permissions,
    effectivePermissions: permissions,
    isActive: member.isActive,
    joinedAt: member.joinedAt.toISOString(),
    store: {
      id: member.store.id,
      name: member.store.name,
      slug: member.store.slug,
      currency: member.store.currency,
      timezone: member.store.timezone,
      status: member.store.status as MembershipDto["store"]["status"],
      createdAt: member.store.createdAt.toISOString(),
    },
  };
}