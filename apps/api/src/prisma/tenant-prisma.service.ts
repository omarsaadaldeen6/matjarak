import { Injectable } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { PrismaService } from "./prisma.service";

export interface IdentityContext {
  userId?: string | null;
  storeId?: string | null;
  platformAdmin?: boolean;
}

/**
 * Runs database work inside a transaction with PostgreSQL session variables
 * that drive Row-Level Security. The API role is never a superuser.
 */
@Injectable()
export class TenantPrismaService {
  constructor(private readonly prisma: PrismaService) {}

  async run<T>(
    identity: IdentityContext,
    work: (tx: Prisma.TransactionClient) => Promise<T>,
    options?: { timeout?: number },
  ): Promise<T> {
    return this.prisma.$transaction(
      async (tx) => {
        await tx.$executeRaw`SELECT set_config('app.user_id', ${identity.userId ?? ""}, true)`;
        await tx.$executeRaw`SELECT set_config('app.store_id', ${identity.storeId ?? ""}, true)`;
        await tx.$executeRaw`SELECT set_config('app.is_platform_admin', ${identity.platformAdmin ? "true" : "false"}, true)`;
        return work(tx);
      },
      { maxWait: 5000, timeout: options?.timeout ?? 15000 },
    );
  }
}