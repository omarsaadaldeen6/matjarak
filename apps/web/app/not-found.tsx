import Link from "next/link";
import { Logo } from "@/components/brand";

export default function NotFound() {
  return (
    <div className="centered-shell">
      <div className="card card--pad" style={{ maxWidth: 460, textAlign: "center" }}>
        <Link href="/" aria-label="متجرَك"><Logo size={36} /></Link>
        <div style={{ fontSize: 64, fontWeight: 700, color: "var(--mj-line-strong)", lineHeight: 1.2, marginTop: 18 }}>404</div>
        <h1 style={{ fontSize: 24 }}>الصفحة غير موجودة</h1>
        <p className="muted small" style={{ marginTop: 8 }}>
          الرابط الذي فتحته غير صحيح أو تم نقل الصفحة. يمكنك العودة إلى لوحة التحكم أو الصفحة الرئيسية.
        </p>
        <div className="flex gap-2" style={{ justifyContent: "center", marginTop: 22 }}>
          <Link className="btn btn--primary btn--sm" href="/dashboard">لوحة التحكم</Link>
          <Link className="btn btn--outline btn--sm" href="/">الرئيسية</Link>
        </div>
      </div>
    </div>
  );
}