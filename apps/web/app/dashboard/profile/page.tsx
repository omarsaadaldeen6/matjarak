import Link from "next/link";
import type { Metadata } from "next";
import { ROLE_LABELS_AR } from "@matjarak/shared";
import { Icon } from "@/components/icons";
import { PageBanner } from "@/components/ui";
import { CopyValue, ResendVerificationForm } from "@/components/forms/store-forms";
import { logoutAction } from "@/lib/actions/auth";
import { getDashboardContext } from "@/lib/context";

export const metadata: Metadata = { title: "ملفي الشخصي" };

export default async function ProfilePage() {
  const context = await getDashboardContext();
  const { user, memberships, membership } = context;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>ملفي الشخصي</h1>
          <p>بيانات حسابك، حالة التحقق، و عضوياتك في المتاجر.</p>
        </div>
        <div className="page-head__actions">
          <form action={logoutAction}>
            <button type="submit" className="btn btn--outline btn--sm">
              <Icon name="logout" size={15} />
              تسجيل الخروج
            </button>
          </form>
        </div>
      </div>

      {!user.emailVerifiedAt ? (
        <PageBanner tone="warning" icon="alert">
          بريدك الإلكتروني غير مؤكد. التأكيد يمنع انتحال حسابك ويضمن وصول إشعارات الأمان والاستعادة.
        </PageBanner>
      ) : null}

      <div className="settings-grid">
        <div className="dash-stack">
          <section className="settings-card">
            <div className="panel__head">
              <div>
                <h2>الحساب</h2>
                <p>معلوماتك الأساسية في متجرَك</p>
              </div>
              <span className="avatar" style={{ width: 46, height: 46, fontSize: 15 }}>{user.fullName.trim().slice(0, 2)}</span>
            </div>
            <dl className="meta-list">
              <div className="meta-row"><dt>الاسم الكامل</dt><dd>{user.fullName}</dd></div>
              <div className="meta-row">
                <dt>البريد الإلكتروني</dt>
                <dd dir="ltr" style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {user.email}
                  {user.emailVerifiedAt ? (
                    <span className="badge badge--success"><Icon name="check" size={11} /> مؤكد</span>
                  ) : (
                    <span className="badge badge--warning">غير مؤكد</span>
                  )}
                </dd>
              </div>
              <div className="meta-row">
                <dt>معرّف المستخدم</dt>
                <dd style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="mono muted">{user.id.slice(0, 8)}…</span>
                  <CopyValue value={user.id} />
                </dd>
              </div>
              <div className="meta-row">
                <dt>نوع الحساب</dt>
                <dd>{user.platformRole === "SUPER_ADMIN" ? "مدير منصة" : "حساب متجر"}</dd>
              </div>
              <div className="meta-row">
                <dt>تاريخ الانضمام</dt>
                <dd>
                  {new Intl.DateTimeFormat("ar-SY", { day: "numeric", month: "long", year: "numeric" })
                    .format(new Date(user.createdAt))}
                </dd>
              </div>
              <div className="meta-row">
                <dt>لغة الواجهة</dt>
                <dd>{user.locale === "ar" ? "العربية" : "English"}</dd>
              </div>
            </dl>
          </section>

          <section className="settings-card">
            <div className="panel__head">
              <div>
                <h2>عضويّاتي</h2>
                <p>المتاجر التي تملك فيها دوراً</p>
              </div>
              <span className="badge badge--teal">{memberships.length} متجر</span>
            </div>
            <div className="stack-2">
              {memberships.map((item) => (
                <div
                  key={item.id}
                  className="role-item"
                  style={{ borderColor: item.storeId === membership?.storeId ? "var(--mj-teal-500)" : undefined }}
                >
                  <span className="role-item__icon"><Icon name="store" size={17} /></span>
                  <div>
                    <b>{item.store.name}</b>
                    <span>{ROLE_LABELS_AR[item.role]} · {item.effectivePermissions.length} صلاحية</span>
                  </div>
                  {item.storeId === membership?.storeId ? (
                    <span className="badge badge--teal" style={{ marginInlineStart: "auto" }}>الحالي</span>
                  ) : null}
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="dash-stack">
          <section className="settings-card">
            <div className="panel__head">
              <div>
                <h2>تأكيد البريد</h2>
                <p>حماية إضافية لحسابك</p>
              </div>
              <span className={`badge ${user.emailVerifiedAt ? "badge--success" : "badge--warning"}`}>
                {user.emailVerifiedAt ? "موثّق" : "مطلوب"}
              </span>
            </div>
            {user.emailVerifiedAt ? (
              <div className="notice-line">
                <Icon name="shieldCheck" size={16} />
                بريدك مؤكد منذ {new Intl.DateTimeFormat("ar-SY", { day: "numeric", month: "long", year: "numeric" })
                  .format(new Date(user.emailVerifiedAt))}. تُرسل إشعارات الأمان إلى هذا البريد.
              </div>
            ) : (
              <>
                <p className="small muted" style={{ marginBottom: 12, lineHeight: 1.8 }}>
                  أرسلنا رسالة تحتوي رابط تأكيد صالح 24 ساعة. تحقق من صندوق الوارد أو اطلب رسالة جديدة.
                </p>
                <ResendVerificationForm verified={false} />
              </>
            )}
          </section>

          <section className="settings-card">
            <div className="panel__head">
              <div>
                <h2>الأمان</h2>
                <p>ضوابط مطبقة على حسابك</p>
              </div>
              <Icon name="shield" size={19} style={{ color: "var(--mj-teal-700)" }} />
            </div>
            <div className="stack-2">
              <div className="notice-line"><Icon name="lock" size={15} /> كلمة المرور مشفّرة بـ Argon2id — لا يمكن لأحد قراءتها.</div>
              <div className="notice-line"><Icon name="clock" size={15} /> الجلسات تُجدَّد تلقائياً، وأي إعادة استخدام مشبوهة تُلغي الجلسة فوراً.</div>
              <div className="notice-line"><Icon name="mail" size={15} /> استعادة كلمة المرور تُبطل كل الجلسات المفتوحة.</div>
            </div>
            <Link className="btn btn--ghost btn--sm mt-3" href="/forgot-password">
              تغيير كلمة المرور عبر البريد
              <Icon name="chevronLeft" size={14} />
            </Link>
          </section>

          <section className="settings-card">
            <h2>تحتاج مساعدة؟</h2>
            <p>فريق المنصة يتابع أي مشكلة أمنية أو تقنية.</p>
            <div className="notice-line">
              <Icon name="info" size={15} />
              راسل مسؤول المنصة من بريدك المسجّل، واذكر وقت المشكلة دون مشاركة كلمة المرور.
            </div>
          </section>
        </div>
      </div>
    </>
  );
}