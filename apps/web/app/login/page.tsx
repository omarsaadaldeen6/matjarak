import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "تسجيل الدخول" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const notices: { tone: "success" | "info" | "warning" | "danger"; text: string }[] = [];
  if (params.reset === "1") notices.push({ tone: "success", text: "تم تعيين كلمة المرور وإلغاء الجلسات السابقة. سجّل الدخول بكلمة المرور الجديدة." });
  if (params.expired === "1") notices.push({ tone: "warning", text: "انتهت جلستك لأسباب أمنية. سجّل الدخول من جديد." });
  if (params.verified === "1") notices.push({ tone: "success", text: "تم تأكيد بريدك الإلكتروني. يمكنك تسجيل الدخول الآن." });

  return (
    <AuthShell>
      <div className="auth-card">
        <div className="auth-card__head">
          <h2>أهلاً بعودتك</h2>
          <p>سجّل الدخول لمتابعة متجرك — مبيعاتك وفريقك بانتظارك.</p>
        </div>
        <LoginForm next={next} notices={notices} />
        <div className="auth-foot">
          ليس لديك حساب؟ <Link href="/register">أنشئ متجرك مجاناً</Link>
        </div>
      </div>
    </AuthShell>
  );
}