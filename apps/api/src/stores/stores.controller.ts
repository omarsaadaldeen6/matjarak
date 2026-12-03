import type {
  AuditActivityDto,
  InvitationCreateInput,
  InvitationDto,
  MemberDto,
  MemberUpdateInput,
  MembershipDto,
  StoreCreateInput,
  StoreDto,
  StoreOverviewDto,
  StoreUpdateInput,
} from "@matjarak/shared";
import {
  invitationCreateSchema,
  memberUpdateSchema,
  storeCreateSchema,
  storeUpdateSchema,
} from "@matjarak/shared";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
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
import { StoreAccessGuard } from "./store-access.guard";
import { StoresService } from "./stores.service";

@ApiTags("Stores")
@ApiBearerAuth()
@Controller("stores")
export class StoresController {
  constructor(private readonly stores: StoresService) {}

  @Post()
  @ApiOperation({ summary: "إنشاء متجر جديد" })
  @ZodBody(storeCreateSchema)
  create(
    @CurrentAuth() auth: AuthContext,
    @Body(new ZodValidationPipe(storeCreateSchema)) body: StoreCreateInput,
    @Meta() meta: RequestMeta,
  ): Promise<StoreDto> {
    return this.stores.create(auth.userId, body, meta);
  }

  @Get()
  @ApiOperation({ summary: "متاجر الحساب الحالي" })
  list(@CurrentAuth() auth: AuthContext): Promise<MembershipDto[]> {
    return this.stores.listMyMemberships(auth.userId);
  }

  @UseGuards(StoreAccessGuard)
  @Get(":storeId")
  @ApiOperation({ summary: "بيانات المتجر" })
  get(@CurrentAuth() auth: AuthContext, @Param("storeId") storeId: string): Promise<StoreDto> {
    return this.stores.get(auth.userId, storeId);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("dashboard.view")
  @Get(":storeId/overview")
  @ApiOperation({ summary: "ملخص المتجر" })
  overview(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
  ): Promise<StoreOverviewDto> {
    return this.stores.overview(auth, access);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("settings.view")
  @Get(":storeId/activity")
  @ApiOperation({ summary: "آخر نشاطات المتجر" })
  activity(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
  ): Promise<AuditActivityDto[]> {
    return this.stores.recentActivity(auth, access);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("settings.manage")
  @Patch(":storeId")
  @ApiOperation({ summary: "تعديل إعدادات المتجر" })
  @ZodBody(storeUpdateSchema)
  update(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Body(new ZodValidationPipe(storeUpdateSchema)) body: StoreUpdateInput,
    @Meta() meta: RequestMeta,
  ): Promise<StoreDto> {
    return this.stores.update(auth, access, body, meta);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("members.view")
  @Get(":storeId/members")
  @ApiOperation({ summary: "موظفو المتجر" })
  members(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
  ): Promise<MemberDto[]> {
    return this.stores.listMembers(auth, access);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("members.invite")
  @Post(":storeId/invitations")
  @ApiOperation({ summary: "دعوة موظف" })
  @ZodBody(invitationCreateSchema)
  invite(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Body(new ZodValidationPipe(invitationCreateSchema)) body: InvitationCreateInput,
    @Meta() meta: RequestMeta,
  ): Promise<InvitationDto> {
    return this.stores.invite(auth, access, body, meta);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("members.view")
  @Get(":storeId/invitations")
  @ApiOperation({ summary: "دعوات المتجر" })
  invitations(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
  ): Promise<InvitationDto[]> {
    return this.stores.listInvitations(auth, access);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("members.manage")
  @Patch(":storeId/members/:memberId")
  @ApiOperation({ summary: "تعديل موظف أو صلاحياته" })
  @ZodBody(memberUpdateSchema)
  updateMember(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Param("memberId") memberId: string,
    @Body(new ZodValidationPipe(memberUpdateSchema)) body: MemberUpdateInput,
    @Meta() meta: RequestMeta,
  ): Promise<MemberDto> {
    return this.stores.updateMember(auth, access, memberId, body, meta);
  }

  @UseGuards(StoreAccessGuard)
  @RequirePermission("members.manage")
  @Delete(":storeId/members/:memberId")
  @HttpCode(204)
  @ApiOperation({ summary: "إيقاف عضوية موظف" })
  async deactivateMember(
    @CurrentAuth() auth: AuthContext,
    @StoreAccess() access: StoreAccessContext,
    @Param("memberId") memberId: string,
    @Meta() meta: RequestMeta,
  ): Promise<void> {
    await this.stores.deactivateMember(auth, access, memberId, meta);
  }
}