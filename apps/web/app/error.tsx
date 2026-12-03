"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="centered-shell">
      <div className="card card--pad" style={{ maxWidth: 460, textAlign: "center" }}>
        <div style={{ width: 56, height: 56, borderRadius: 16, background: "var(--mj-danger-bg)", color: "var(--mj-danger)", display: "grid", placeItems: "center", margin: "0 auto 16px", fontSize: 24, fontWeight: 700 }}>
          !
        </div>
        <h1 style={{ fontSize: 23 }}>حدث خطأ غير متوقع</h1>
        <p className="muted small" style={{ marginTop: 8, lineHeight: 1.8 }}>
          لم نكشف أي تفاصيل تقنية حفاظاً على أمان بياناتك. يمكنك إعادة المحاولة، أو العودة لاحقاً
          إذا استمرت المشكلة.
        </p>
        <div className="flex gap-2" style={{ justifyContent: "center", marginTop: 22 }}>
          <button type="button" className="btn btn--primary btn--sm" onClick={reset}>إعادة المحاولة</button>
          <Link className="btn btn--outline btn--sm" href="/">الرئيسية</Link>
        </div>
      </div>
    </div>
  );
}