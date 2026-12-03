import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { ResetForm } from "@/components/forms/auth-forms";
import { Icon } from "@/components/icons";

export const metadata: Metadata = { title: "تعيين كلمة مرور جديدة" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : "";

  return (
    <AuthShell>
      <div className="auth-card">
        {token ? (
          <>
            <div className="auth-card__head">
              <h2>كلمة مرور جديدة</h2>
              <p>اختر كلمة مرور قوية. عند الحفظ ستُلغى كل الجلسات المفتوحة لحماية حسابك.</p>
            </div>
            <ResetForm token={token} />
          </>
        ) : (
          <div className="auth-success-card">
            <div className="auth-success-card__icon" style={{ background: "var(--mj-danger-bg)", color: "var(--mj-danger)" }}>
              <Icon name="alert" size={28} />
            </div>
            <h2>رابط غير مكتمل</h2>
            <p>الرابط الذي فتحته لا يحتوي رمزاً صالحاً. اطلب رسالة استعادة جديدة من صفحة نسيت كلمة المرور.</p>
            <Link className="btn btn--primary" href="/forgot-password">طلب رابط جديد</Link>
          </div>
        )}
        <div className="auth-foot">
          <Link href="/login">العودة لتسجيل الدخول</Link>
        </div>
      </div>
    </AuthShell>
  );
}