import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { ForgotForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "استعادة كلمة المرور" };

export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <div className="auth-card">
        <div className="auth-card__head">
          <h2>استعادة كلمة المرور</h2>
          <p>أدخل بريدك وسنرسل رابطاً آمناً لتعيين كلمة مرور جديدة. الرابط صالح 30 دقيقة ولمرة واحدة.</p>
        </div>
        <ForgotForm />
        <div className="auth-foot">
          تذكّرت كلمة المرور؟ <Link href="/login">تسجيل الدخول</Link>
        </div>
      </div>
    </AuthShell>
  );
}