import { Module } from "@nestjs/common";
import { AccessTokenGuard } from "./access-token.guard";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { MailService } from "./mail.service";
import { PasswordService } from "./password.service";
import { TokenService } from "./token.service";

@Module({
  controllers: [AuthController],
  providers: [AuthService, TokenService, PasswordService, MailService, AccessTokenGuard],
  exports: [TokenService, AccessTokenGuard, MailService],
})
export class AuthModule {}