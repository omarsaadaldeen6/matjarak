import { Module } from "@nestjs/common";
import { AuthModule } from "../auth/auth.module";
import { StoreAccessGuard } from "../stores/store-access.guard";
import { CategoriesController } from "./categories.controller";
import { CategoriesService } from "./categories.service";

@Module({
  imports: [AuthModule],
  controllers: [CategoriesController],
  providers: [CategoriesService, StoreAccessGuard],
})
export class CategoriesModule {}
