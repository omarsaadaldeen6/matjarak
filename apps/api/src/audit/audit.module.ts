import { Global, Injectable, Module } from "@nestjs/common";
import type { Prisma } from "@prisma/client";
import { Logger } from "nestjs-pino";
import { PrismaModule } from "../prisma/prisma.module";
import { PrismaService } from "../prisma/prisma.service";

export interface AuditEntry {
  action: string;
  storeId?: string | null;
  actorUserId?: string | null;
  actorRole?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
  metadata?: Prisma.InputJsonValue;
}

@Injectable()
export class AuditService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly logger: Logger,
  ) {}

  async record(entry: AuditEntry, tx?: Prisma.TransactionClient): Promise<void> {
    const client = tx ?? this.prisma;
    try {
      // createMany issues a plain INSERT (no RETURNING), so tenant rows stay
      // subject to the INSERT policy without needing read visibility.
      await client.auditLog.createMany({
        data: [
          {
            action: entry.action.slice(0, 60),
            storeId: entry.storeId ?? null,
            actorUserId: entry.actorUserId ?? null,
            actorRole: entry.actorRole ?? null,
            entityType: entry.entityType ?? null,
            entityId: entry.entityId ?? null,
            ipHash: entry.ipHash ?? null,
            userAgent: entry.userAgent ?? null,
            metadata: entry.metadata,
          },
        ],
      });
    } catch (error) {
      if (tx) throw error;
      this.logger.warn({ err: error, action: entry.action }, "audit write failed");
    }
  }
}

@Global()
@Module({
  imports: [PrismaModule],
  providers: [AuditService],
  exports: [AuditService],
})
export class AuditModule {}