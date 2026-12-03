import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { RegisterForm } from "@/components/forms/auth-forms";

export const metadata: Metadata = { title: "إنشاء حساب" };

export default function RegisterPage() {
  return (
    <AuthShell
      headline={
        <>
          ابدأ متجرك
          <br />
          على <em>أساس صلب</em>
        </>
      }
      lead="أنشئ حسابك الآن، وسمِّ متجرك، وادعُ فريقك. لا بطاقة بنكية ولا إعدادات معقدة."
    >
      <div className="auth-card auth-card--wide">
        <div className="auth-card__head">
          <h2>أنشئ حسابك</h2>
          <p>دقيقة واحدة تفصلك عن متجر منظّم، وكل موظف يعرف مهامه.</p>
        </div>
        <RegisterForm />
        <div className="auth-foot">
          لديك حساب بالفعل؟ <Link href="/login">تسجيل الدخول</Link>
        </div>
      </div>
    </AuthShell>
  );
}