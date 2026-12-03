import Link from "next/link";
import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { VerifyEmailForm } from "@/components/forms/auth-forms";
import { Icon } from "@/components/icons";

export const metadata: Metadata = { title: "تأكيد البريد الإلكتروني" };

export default async function VerifyEmailPage({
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
              <h2>تأكيد بريدك</h2>
              <p>خطوة واحدة تفصل حسابك عن التنبيهات الأمنية وإشعارات المتجر.</p>
            </div>
            <VerifyEmailForm token={token} />
          </>
        ) : (
          <div className="auth-success-card">
            <div className="auth-success-card__icon" style={{ background: "var(--mj-danger-bg)", color: "var(--mj-danger)" }}>
              <Icon name="alert" size={28} />
            </div>
            <h2>رابط غير مكتمل</h2>
            <p>هذا الرابط لا يحتوي رمز تأكيد. اطلب رسالة جديدة من صفحة حسابك بعد تسجيل الدخول.</p>
            <Link className="btn btn--primary" href="/login">تسجيل الدخول</Link>
          </div>
        )}
        <div className="auth-foot">
          <Link href="/dashboard/profile">إعادة إرسال رسالة التأكيد</Link>
        </div>
      </div>
    </AuthShell>
  );
}