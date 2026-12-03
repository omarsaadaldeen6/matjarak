import type { AdminOverviewDto } from "@matjarak/shared";
import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { PlatformAdminGuard } from "../auth/platform-admin.guard";
import type { AuthContext } from "../auth/auth.types";
import { CurrentAuth } from "../common/params";
import { AdminService } from "./admin.service";

@ApiTags("Platform Admin")
@ApiBearerAuth()
@UseGuards(PlatformAdminGuard)
@Controller("admin")
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get("overview")
  @ApiOperation({ summary: "نظرة عامة على المنصة (مدير المنصة فقط)" })
  overview(@CurrentAuth() auth: AuthContext): Promise<AdminOverviewDto> {
    return this.admin.overview(auth);
  }
}