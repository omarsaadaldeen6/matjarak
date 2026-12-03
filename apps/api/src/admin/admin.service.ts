import type { AdminOverviewDto } from "@matjarak/shared";
import { Injectable } from "@nestjs/common";
import type { AuthContext } from "../auth/auth.types";
import { TenantPrismaService } from "../prisma/tenant-prisma.service";

@Injectable()
export class AdminService {
  constructor(private readonly tenant: TenantPrismaService) {}

  async overview(auth: AuthContext): Promise<AdminOverviewDto> {
    return this.tenant.run({ userId: auth.userId, platformAdmin: true }, async (tx) => {
      const users = await tx.user.count();
      const verifiedUsers = await tx.user.count({ where: { emailVerifiedAt: { not: null } } });
      const stores = await tx.store.count({ where: { deletedAt: null } });
      const activeSessions = await tx.session.count({
        where: { revokedAt: null, expiresAt: { gt: new Date() } },
      });

      const recentStores = await tx.store.findMany({
        where: { deletedAt: null },
        orderBy: { createdAt: "desc" },
        take: 6,
        include: {
          members: {
            where: { role: "owner" },
            take: 1,
            include: { user: { select: { fullName: true } } },
          },
        },
      });

      const recentUsers = await tx.user.findMany({
        orderBy: { createdAt: "desc" },
        take: 6,
        select: { id: true, fullName: true, email: true, createdAt: true },
      });

      return {
        counts: { users, stores, verifiedUsers, activeSessions },
        recentStores: recentStores.map((store) => ({
          id: store.id,
          name: store.name,
          slug: store.slug,
          createdAt: store.createdAt.toISOString(),
          ownerName: store.members[0]?.user.fullName ?? null,
        })),
        recentUsers: recentUsers.map((user) => ({
          id: user.id,
          fullName: user.fullName,
          email: user.email,
          createdAt: user.createdAt.toISOString(),
        })),
      };
    });
  }
}