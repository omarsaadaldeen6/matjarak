import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Logo } from "@/components/brand";
import { Icon } from "@/components/icons";
import { StoreCreateForm } from "@/components/forms/store-forms";
import { getMe } from "@/lib/context";
import { UnauthorizedError } from "@/lib/api";

export const metadata: Metadata = { title: "إنشاء متجرك" };

export default async function OnboardingPage() {
  try {
    const me = await getMe();
    if (me.memberships.length > 0) redirect("/dashboard");
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/login?expired=1");
    throw error;
  }

  return (
    <div className="onboarding-shell">
      <div className="onboarding-card fade-up">
        <div className="onboarding-head">
          <Link href="/" aria-label="متجرَك" style={{ display: "inline-flex", marginBottom: 22 }}>
            <Logo size={38} tagline />
          </Link>
          <div className="steps-dots" aria-hidden="true">
            <i className="is-on" />
            <i />
            <i />
          </div>
          <div className="onboarding-head__icon"><Icon name="store" size={26} /></div>
          <h1>سمِّ متجرك وابدأ</h1>
          <p>خطوة أخيرة قبل لوحة التحكم. يمكنك تغيير كل هذه الإعدادات لاحقاً في أي وقت.</p>
        </div>
        <StoreCreateForm />
        <div className="onboarding-foot">
          <Icon name="shieldCheck" size={14} />
          ستكون مالك المتجر بكل الصلاحيات، ويمكنك دعوة فريقك بعد الإنشاء.
        </div>
      </div>
    </div>
  );
}