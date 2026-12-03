import { Global, Injectable, Module } from "@nestjs/common";
import type { Permission } from "@matjarak/shared";
import { PrismaModule } from "../prisma/prisma.module";
import { PrismaService } from "../prisma/prisma.service";
import { effectiveRolePermissions } from "./membership.mapper";

interface CacheEntry {
  loadedAt: number;
  map: Map<string, string[]>;
}

const CACHE_TTL_MS = 60_000;

@Injectable()
export class PermissionsService {
  private cache: CacheEntry | null = null;

  constructor(private readonly prisma: PrismaService) {}

  private async load(): Promise<Map<string, string[]>> {
    if (this.cache && Date.now() - this.cache.loadedAt < CACHE_TTL_MS) {
      return this.cache.map;
    }
    const rows = await this.prisma.rolePermission.findMany({
      select: { roleCode: true, permissionCode: true },
    });
    const map = new Map<string, string[]>();
    for (const row of rows) {
      const list = map.get(row.roleCode) ?? [];
      list.push(row.permissionCode);
      map.set(row.roleCode, list);
    }
    this.cache = { loadedAt: Date.now(), map };
    return map;
  }

  async effective(role: string, grants: readonly string[] | null | undefined): Promise<Permission[]> {
    const map = await this.load();
    return effectiveRolePermissions(map, role, grants);
  }

  async rolesWithPermissions(): Promise<Map<string, string[]>> {
    return this.load();
  }
}

@Global()
@Module({
  imports: [PrismaModule],
  providers: [PermissionsService],
  exports: [PermissionsService],
})
export class RbacModule {}