"use server";

import { redirect } from "next/navigation";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  verifyEmailSchema,
  type SessionResponseDto,
} from "@matjarak/shared";
import { apiFetch, apiFetchPublic, actionError } from "../api";
import { clearSession, readSession, saveSession } from "../session";
import { formString, safeNext, zodState, type ActionState } from "../action-utils";

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formString(formData, "email"),
    password: formString(formData, "password"),
  });
  if (!parsed.success) return zodState(parsed.error);

  let session: SessionResponseDto;
  try {
    session = await apiFetchPublic<SessionResponseDto>("/auth/login", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  await saveSession(session);

  const next = safeNext(formData.get("next"));
  if (next) redirect(next);
  redirect(session.memberships.length > 0 ? "/dashboard" : "/onboarding");
}

export async function registerAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    fullName: formString(formData, "fullName"),
    email: formString(formData, "email"),
    password: formString(formData, "password"),
    acceptTerms: formData.get("acceptTerms") === "on" ? true : false,
    locale: "ar",
  });
  if (!parsed.success) return zodState(parsed.error);

  let session: SessionResponseDto;
  try {
    session = await apiFetchPublic<SessionResponseDto>("/auth/register", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  await saveSession(session);
  redirect("/onboarding");
}

export async function forgotPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = forgotPasswordSchema.safeParse({ email: formString(formData, "email") });
  if (!parsed.success) return zodState(parsed.error);
  try {
    await apiFetchPublic("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch {
    // Anti-enumeration: never reveal whether the account exists
  }
  return {
    success: "إذا كان البريد مسجلاً لدينا، ستصلك رسالة تحتوي رابط إعادة التعيين خلال دقائق.",
  };
}

export async function resetPasswordAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formString(formData, "token"),
    password: formString(formData, "password"),
  });
  if (!parsed.success) return zodState(parsed.error);
  try {
    await apiFetchPublic("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  redirect("/login?reset=1");
}

export async function verifyEmailAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = verifyEmailSchema.safeParse({ token: formString(formData, "token") });
  if (!parsed.success) return zodState(parsed.error);
  try {
    await apiFetchPublic("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
  } catch (error) {
    return { error: actionError(error) };
  }
  return { success: "تم تأكيد بريدك الإلكتروني بنجاح. يمكنك الآن استخدام كل مزايا متجرك." };
}

export async function resendVerificationAction(): Promise<ActionState> {
  const session = await readSession();
  if (!session) return { error: "يجب تسجيل الدخول" };
  try {
    await apiFetch("/auth/send-verification", { method: "POST", persistRefresh: true });
  } catch (error) {
    return { error: actionError(error) };
  }
  return { success: "أرسلنا رسالة تأكيد جديدة إلى بريدك الإلكتروني." };
}

export async function logoutAction(): Promise<void> {
  const session = await readSession();
  if (session) {
    try {
      await apiFetch("/auth/logout", { method: "POST", persistRefresh: true });
    } catch {
      // Local session is cleared regardless
    }
  }
  await clearSession();
  redirect("/login");
}
