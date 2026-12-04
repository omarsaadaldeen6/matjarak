import type {
  CategoryCreateInput,
  CategoryDto,
  CategoryReorderInput,
  CategoryUpdateInput,
} from "@matjarak/shared";
import { Injectable } from "@nestjs/common";
import type { Category, Prisma } from "@prisma/client";
import { AuditService } from "../audit/audit.module";
import type { AuthContext, StoreAccessContext } from "../auth/auth.types";
import { AppException } from "../common/app-exception";
import { hashIp } from "../common/crypto";
import type { RequestMeta } from "../common/params";
import { env } from "../config/env";
import { TenantPrismaService } from "../prisma/tenant-prisma.service";

type CategoryWithCount = Prisma.CategoryGetPayload<{
  include: { _count: { select: { products: { where: { deletedAt: null } } } } };
}>;

function toCategoryDto(category: CategoryWithCount): CategoryDto {
  return {
    id: category.id,
    name: category.name,
    parentId: category.parentId,
    sortOrder: category.sortOrder,
    isActive: category.isActive,
    productCount: category._count.products,
    createdAt: category.createdAt.toISOString(),
    updatedAt: category.updatedAt.toISOString(),
  };
}

@Injectable()
export class CategoriesService {
  constructor(
    private readonly tenant: TenantPrismaService,
    private readonly audit: AuditService,
  ) {}

  private ipHash(meta: RequestMeta): string {
    return hashIp(meta.ip, env.JWT_ACCESS_SECRET);
  }

  private async lockCategoryTree(tx: Prisma.TransactionClient, storeId: string): Promise<void> {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${storeId}, 0))`;
  }

  private async findActiveCategory(
    tx: Prisma.TransactionClient,
    storeId: string,
    categoryId: string,
  ): Promise<Category> {
    const category = await tx.category.findFirst({
      where: { id: categoryId, storeId, deletedAt: null },
    });
    if (!category) throw AppException.notFound("CATEGORY_NOT_FOUND");
    return category;
  }

  private async assertParent(
    tx: Prisma.TransactionClient,
    storeId: string,
    parentId: string,
  ): Promise<Category> {
    const parent = await tx.category.findFirst({
      where: { id: parentId, storeId, deletedAt: null, isActive: true },
    });
    if (!parent) {
      throw AppException.conflict("CATEGORY_PARENT_INVALID", "التصنيف الأب غير موجود أو غير فعال في هذا المتجر");
    }
    return parent;
  }

  private async assertExistingParent(
    tx: Prisma.TransactionClient,
    storeId: string,
    parentId: string,
  ): Promise<Category> {
    const parent = await tx.category.findFirst({
      where: { id: parentId, storeId, deletedAt: null },
    });
    if (!parent) {
      throw AppException.conflict("CATEGORY_PARENT_INVALID", "التصنيف الأب غير موجود في هذا المتجر أو مؤرشف");
    }
    return parent;
  }

  private async assertNoCycle(
    tx: Prisma.TransactionClient,
    storeId: string,
    categoryId: string,
    parentId: string,
  ): Promise<void> {
    const rows = await tx.$queryRaw<{ hasCycle: boolean }[]>`
      WITH RECURSIVE ancestors(id, parent_id) AS (
        SELECT id, parent_id
        FROM categories
        WHERE id = ${parentId}::uuid
          AND store_id = ${storeId}::uuid
          AND deleted_at IS NULL
        UNION
        SELECT category.id, category.parent_id
        FROM categories category
        JOIN ancestors ON category.id = ancestors.parent_id
        WHERE category.store_id = ${storeId}::uuid
          AND category.deleted_at IS NULL
      )
      SELECT EXISTS (
        SELECT 1 FROM ancestors WHERE id = ${categoryId}::uuid
      ) AS "hasCycle"
    `;
    if (rows[0]?.hasCycle) {
      throw AppException.conflict("CATEGORY_PARENT_CYCLE", "لا يمكن نقل التصنيف إلى أحد فروعه");
    }
  }

  private async writeAudit(
    tx: Prisma.TransactionClient,
    auth: AuthContext,
    access: StoreAccessContext,
    meta: RequestMeta,
    action: string,
    categoryId: string,
    metadata?: Prisma.InputJsonValue,
  ): Promise<void> {
    await this.audit.record(
      {
        action,
        storeId: access.storeId,
        actorUserId: auth.userId,
        actorRole: access.role,
        entityType: "category",
        entityId: categoryId,
        ipHash: this.ipHash(meta),
        userAgent: meta.userAgent,
        metadata,
      },
      tx,
    );
  }

  async list(auth: AuthContext, access: StoreAccessContext): Promise<CategoryDto[]> {
    const categories = await this.tenant.run(
      { userId: auth.userId, storeId: access.storeId },
      (tx) =>
        tx.category.findMany({
          where: { storeId: access.storeId, deletedAt: null },
          include: { _count: { select: { products: { where: { deletedAt: null } } } } },
          orderBy: [
            { parentId: { sort: "asc", nulls: "first" } },
            { sortOrder: "asc" },
            { name: "asc" },
            { id: "asc" },
          ],
        }),
    );
    return categories.map(toCategoryDto);
  }

  async create(
    auth: AuthContext,
    access: StoreAccessContext,
    input: CategoryCreateInput,
    meta: RequestMeta,
  ): Promise<CategoryDto> {
    const category = await this.tenant.run(
      { userId: auth.userId, storeId: access.storeId },
      async (tx) => {
        await this.lockCategoryTree(tx, access.storeId);
        if (input.parentId) await this.assertParent(tx, access.storeId, input.parentId);
        const siblingOrder = await tx.category.aggregate({
          where: { storeId: access.storeId, parentId: input.parentId ?? null, deletedAt: null },
          _max: { sortOrder: true },
        });
        const created = await tx.category.create({
          data: {
            storeId: access.storeId,
            name: input.name,
            parentId: input.parentId ?? null,
            sortOrder: (siblingOrder._max.sortOrder ?? -1) + 1,
          },
          include: { _count: { select: { products: { where: { deletedAt: null } } } } },
        });
        await this.writeAudit(tx, auth, access, meta, "category.created", created.id);
        return created;
      },
    );
    return toCategoryDto(category);
  }

  async update(
    auth: AuthContext,
    access: StoreAccessContext,
    categoryId: string,
    input: CategoryUpdateInput,
    meta: RequestMeta,
  ): Promise<CategoryDto> {
    const category = await this.tenant.run(
      { userId: auth.userId, storeId: access.storeId },
      async (tx) => {
        await this.lockCategoryTree(tx, access.storeId);
        const existing = await this.findActiveCategory(tx, access.storeId, categoryId);
        const parentId = input.parentId !== undefined ? input.parentId : existing.parentId;
        const parentChanged = input.parentId !== undefined && input.parentId !== existing.parentId;
        if (parentChanged && parentId) {
          await this.assertParent(tx, access.storeId, parentId);
          await this.assertNoCycle(tx, access.storeId, categoryId, parentId);
        }

        if (input.isActive === false && existing.isActive) {
          const activeChildren = await tx.category.count({
            where: { storeId: access.storeId, parentId: categoryId, deletedAt: null, isActive: true },
          });
          if (activeChildren > 0) {
            throw AppException.conflict("CATEGORY_HAS_CHILDREN", "عطّل التصنيفات الفرعية أولاً");
          }
        }
        if (input.isActive === true && parentId) {
          await this.assertParent(tx, access.storeId, parentId);
        }

        const updated = await tx.category.update({
          where: { id: existing.id },
          data: {
            ...(input.name !== undefined ? { name: input.name } : {}),
            ...(input.parentId !== undefined ? { parentId: input.parentId } : {}),
            ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
          },
          include: { _count: { select: { products: { where: { deletedAt: null } } } } },
        });
        const action =
          input.isActive !== undefined && input.isActive !== existing.isActive
            ? input.isActive
              ? "category.activated"
              : "category.deactivated"
            : "category.updated";
        await this.writeAudit(tx, auth, access, meta, action, updated.id, {
          fields: Object.keys(input),
        });
        return updated;
      },
    );
    return toCategoryDto(category);
  }

  async reorder(
    auth: AuthContext,
    access: StoreAccessContext,
    input: CategoryReorderInput,
    meta: RequestMeta,
  ): Promise<CategoryDto[]> {
    await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      await this.lockCategoryTree(tx, access.storeId);
      if (input.parentId) await this.assertExistingParent(tx, access.storeId, input.parentId);

      const siblings = await tx.category.findMany({
        where: { storeId: access.storeId, parentId: input.parentId ?? null, deletedAt: null },
        select: { id: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }, { id: "asc" }],
      });
      const requested = new Set(input.categoryIds);
      if (
        siblings.length !== input.categoryIds.length ||
        siblings.some((category) => !requested.has(category.id))
      ) {
        throw AppException.conflict("CATEGORY_ORDER_STALE", "تغيّرت قائمة التصنيفات. حدّث الصفحة ثم أعد المحاولة");
      }

      const hasChanged = siblings.some((category, index) => category.id !== input.categoryIds[index]);
      if (!hasChanged) return;

      for (const [sortOrder, id] of input.categoryIds.entries()) {
        const result = await tx.category.updateMany({
          where: { id, storeId: access.storeId, deletedAt: null },
          data: { sortOrder },
        });
        if (result.count !== 1) {
          throw AppException.conflict("CATEGORY_ORDER_STALE", "تغيّرت قائمة التصنيفات. حدّث الصفحة ثم أعد المحاولة");
        }
      }
      await this.writeAudit(tx, auth, access, meta, "category.reordered", input.categoryIds[0], {
        count: input.categoryIds.length,
        parentId: input.parentId ?? null,
      });
    });
    return this.list(auth, access);
  }

  async delete(
    auth: AuthContext,
    access: StoreAccessContext,
    categoryId: string,
    meta: RequestMeta,
  ): Promise<void> {
    await this.tenant.run({ userId: auth.userId, storeId: access.storeId }, async (tx) => {
      await this.lockCategoryTree(tx, access.storeId);
      const category = await this.findActiveCategory(tx, access.storeId, categoryId);
      const productCount = await tx.product.count({
        where: { storeId: access.storeId, categoryId: category.id, deletedAt: null },
      });
      if (productCount > 0) {
        throw AppException.conflict("CATEGORY_HAS_PRODUCTS", "لا يمكن حذف تصنيف مرتبط بمنتجات");
      }
      const childCount = await tx.category.count({
        where: { storeId: access.storeId, parentId: category.id, deletedAt: null },
      });
      if (childCount > 0) {
        throw AppException.conflict("CATEGORY_HAS_CHILDREN", "احذف أو انقل التصنيفات الفرعية أولاً");
      }
      await tx.category.update({
        where: { id: category.id },
        data: { deletedAt: new Date(), isActive: false },
      });
      await this.writeAudit(tx, auth, access, meta, "category.deleted", category.id);
    });
  }
}
