import type {
  CategoryCreateInput,
  CategoryDto,
  CategoryReorderInput,
  CategoryUpdateInput,
} from "@matjarak/shared";
import {
  categoryCreateSchema,
  categoryReorderSchema,
  categoryUpdateSchema,
} from "@matjarak/shared";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { AuthContext, StoreAccessContext } from "../auth/auth.types";
import { CurrentAuth, Meta, StoreAccess, type RequestMeta } from "../common/params";
import { RequirePermission } from "../common/decorators";
import { ZodBody } from "../common/swagger";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { StoreAccessGuard } from "../stores/store-access.guard";
import { CategoriesService } from "./categories.service";

@ApiTags("Categories")
@ApiBearerAuth()
@Controller("stores/:storeId/categories")
export class CategoriesController {
  constructor(private readonly categories: CategoriesService) {}

  @UseGuards(StoreAccessGuard)
  @RequirePermission("products.view")
  @Get()
  @ApiOperation({ summary: "قائمة تصنيفات المتجر" })
  list(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
  ): Promise<CategoryDto[]> {
    return this.categories.list(auth, access);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("products.manage")
  @Post()
  @ApiOperation({ summary: "إنشاء تصنيف" })
  @ZodBody(categoryCreateSchema)
  create(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Body(new ZodValidationPipe(categoryCreateSchema)) body: CategoryCreateInput,
    @Meta() meta: RequestMeta,
  ): Promise<CategoryDto> {
    return this.categories.create(auth, access, body, meta);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("products.manage")
  @Patch("reorder")
  @ApiOperation({ summary: "ترتيب التصنيفات" })
  @ZodBody(categoryReorderSchema)
  reorder(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Body(new ZodValidationPipe(categoryReorderSchema)) body: CategoryReorderInput,
    @Meta() meta: RequestMeta,
  ): Promise<CategoryDto[]> {
    return this.categories.reorder(auth, access, body, meta);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("products.manage")
  @Patch(":categoryId")
  @ApiOperation({ summary: "تعديل تصنيف أو حالته" })
  @ZodBody(categoryUpdateSchema)
  update(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Param("categoryId", ParseUUIDPipe) categoryId: string,
    @Body(new ZodValidationPipe(categoryUpdateSchema)) body: CategoryUpdateInput,
    @Meta() meta: RequestMeta,
  ): Promise<CategoryDto> {
    return this.categories.update(auth, access, categoryId, body, meta);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("products.manage")
  @Delete(":categoryId")
  @HttpCode(204)
  @ApiOperation({ summary: "حذف تصنيف غير مرتبط" })
  async delete(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Param("categoryId", ParseUUIDPipe) categoryId: string,
    @Meta() meta: RequestMeta,
  ): Promise<void> {
    await this.categories.delete(auth, access, categoryId, meta);
  }
}
