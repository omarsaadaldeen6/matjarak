import type {
  ForgotPasswordInput,
  LoginInput,
  MeResponseDto,
  RegisterInput,
  ResetPasswordInput,
  SessionResponseDto,
  UserDto,
  VerifyEmailInput,
} from "@matjarak/shared";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
} from "@matjarak/shared";
import { Body, Controller, Get, HttpCode, Post } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";
import { z } from "zod";
import { CurrentAuth } from "../common/params";
import { Meta, type RequestMeta } from "../common/params";
import { Public } from "../common/decorators";
import { ZodBody } from "../common/swagger";
import { ZodValidationPipe } from "../common/zod-validation.pipe";
import type { AuthContext } from "./auth.types";
import { AuthService } from "./auth.service";

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(20, { message: "رمز التحديث غير صالح" }).max(300),
});
type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;

@ApiTags("Authentication")
@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 15 * 60_000 } })
  @Post("register")
  @ApiOperation({ summary: "إنشاء حساب جديد" })
  @ZodBody(registerSchema)
  register(
    @Body(new ZodValidationPipe(registerSchema)) body: RegisterInput,
    @Meta() meta: RequestMeta,
  ): Promise<SessionResponseDto> {
    return this.auth.register(body, meta);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 5 * 60_000 } })
  @Post("login")
  @HttpCode(200)
  @ApiOperation({ summary: "تسجيل الدخول" })
  @ZodBody(loginSchema)
  login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Meta() meta: RequestMeta,
  ): Promise<SessionResponseDto> {
    return this.auth.login(body, meta);
  }

  @Public()
  @Throttle({ default: { limit: 30, ttl: 5 * 60_000 } })
  @Post("refresh")
  @HttpCode(200)
  @ApiOperation({ summary: "تدوير جلسة الدخول" })
  @ZodBody(refreshTokenSchema)
  refresh(
    @Body(new ZodValidationPipe(refreshTokenSchema)) body: RefreshTokenInput,
    @Meta() meta: RequestMeta,
  ): Promise<SessionResponseDto> {
    return this.auth.refresh(body.refreshToken, meta);
  }

  @Public()
  @Post("logout")
  @HttpCode(204)
  @ApiOperation({ summary: "إنهاء الجلسة" })
  @ZodBody(refreshTokenSchema)
  async logout(
    @Body(new ZodValidationPipe(refreshTokenSchema)) body: RefreshTokenInput,
    @Meta() meta: RequestMeta,
  ): Promise<void> {
    await this.auth.logout(body.refreshToken, meta);
  }

  @Public()
  @Throttle({ default: { limit: 3, ttl: 15 * 60_000 } })
  @Post("forgot-password")
  @HttpCode(202)
  @ApiOperation({ summary: "طلب استعادة كلمة المرور" })
  @ZodBody(forgotPasswordSchema)
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordInput,
    @Meta() meta: RequestMeta,
  ): Promise<void> {
    await this.auth.forgotPassword(body.email, meta);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 15 * 60_000 } })
  @Post("reset-password")
  @HttpCode(204)
  @ApiOperation({ summary: "تعيين كلمة مرور جديدة" })
  @ZodBody(resetPasswordSchema)
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput,
    @Meta() meta: RequestMeta,
  ): Promise<void> {
    await this.auth.resetPassword(body.token, body.password, meta);
  }

  @Public()
  @Throttle({ default: { limit: 10, ttl: 15 * 60_000 } })
  @Post("verify-email")
  @HttpCode(200)
  @ApiOperation({ summary: "تأكيد البريد الإلكتروني" })
  @ZodBody(verifyEmailSchema)
  verifyEmail(
    @Body(new ZodValidationPipe(verifyEmailSchema)) body: VerifyEmailInput,
    @Meta() meta: RequestMeta,
  ): Promise<UserDto> {
    return this.auth.verifyEmail(body.token, meta);
  }

  @ApiBearerAuth()
  @Get("me")
  @ApiOperation({ summary: "بيانات الحساب والمتاجر" })
  me(@CurrentAuth() auth: AuthContext): Promise<MeResponseDto> {
    return this.auth.me(auth.userId);
  }

  @ApiBearerAuth()
  @Throttle({ default: { limit: 3, ttl: 15 * 60_000 } })
  @Post("send-verification")
  @HttpCode(202)
  @ApiOperation({ summary: "إعادة إرسال رابط تأكيد البريد" })
  async sendVerification(@CurrentAuth() auth: AuthContext, @Meta() meta: RequestMeta): Promise<void> {
    await this.auth.sendVerification(auth.userId, meta);
  }
}