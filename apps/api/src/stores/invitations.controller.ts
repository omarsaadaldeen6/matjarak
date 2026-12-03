import type { InvitationAcceptInput } from "@matjarak/shared";
import { invitationAcceptSchema } from "@matjarak/shared";
import { Body, Controller, HttpCode, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import type { AuthContext } from "../auth/auth.types";
import { CurrentAuth, Meta, type RequestMeta } from "../common/params";
import { ZodBody } from "../common/swagger";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import { StoresService } from "./stores.service";

@ApiTags("Invitations")
@ApiBearerAuth()
@Controller("invitations")
export class InvitationsController {
  constructor(private readonly stores: StoresService) {}

  @Post("accept")
  @HttpCode(200)
  @ApiOperation({ summary: "قبول دعوة الانضمام إلى متجر" })
  @ZodBody(invitationAcceptSchema)
  accept(
    @CurrentAuth() auth: AuthContext,
    @Body(new ZodValidationPipe(invitationAcceptSchema)) body: InvitationAcceptInput,
    @Meta() meta: RequestMeta,
  ): Promise<{ storeId: string; storeName: string }> {
    return this.stores.acceptInvitation(auth, body.token, meta);
  }
}