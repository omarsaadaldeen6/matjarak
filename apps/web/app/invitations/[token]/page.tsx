import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { Logo } from "@/components/brand";
import { Icon } from "@/components/icons";
import { AcceptInvitationForm } from "@/components/forms/store-forms";
import { getMe } from "@/lib/context";
import { UnauthorizedError } from "@/lib/api";

export const metadata: Metadata = { title: "دعوة للانضمام" };

export default async function InvitationPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;

  let email = "";
  try {
    const me = await getMe();
    email = me.user.email;
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect(`/login?next=${encodeURIComponent(`/invitations/${token}`)}`);
    throw error;
  }

  return (
    <div className="centered-shell">
      <div className="card card--pad invite-card fade-up">
        <Link href="/" aria-label="متجرَك" style={{ display: "inline-flex", marginBottom: 22 }}>
          <Logo size={34} />
        </Link>
        <div className="invite-card__icon"><Icon name="users" size={30} /></div>
        <h2>دعوة للانضمام إلى فريق</h2>
        <p>
          وصلتك دعوة للانضمام إلى متجر على متجرَك. بعد القبول ستظهر شاشات المتجر المسموح بها
          لدورك فقط، ويمكن لصاحب المتجر تعديل صلاحياتك لاحقاً.
        </p>
        <AcceptInvitationForm token={token} email={email} />
        <div className="auth-foot">
          <Link href="/dashboard">العودة إلى حسابك</Link>
        </div>
      </div>
    </div>
  );
}