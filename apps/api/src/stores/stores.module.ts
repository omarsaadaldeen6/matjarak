import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { InvitationsController } from "./invitations.controller";
import { StoreAccessGuard } from "./store-access.guard";
import { StoresController } from "./stores.controller";
import { StoresService } from "./stores.service";

@Module({
  imports: [AuthModule],
  controllers: [StoresController, InvitationsController],
  providers: [StoresService, StoreAccessGuard],
  exports: [StoresService],
})
export class StoresModule {}