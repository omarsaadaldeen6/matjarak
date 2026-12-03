import Link from "next/link";
import type { Metadata } from "next";
import { CURRENCIES, hasPermission } from "@matjarak/shared";
import { Icon } from "@/components/icons";
import { PageBanner } from "@/components/ui";
import { CopyValue, StoreSettingsForm } from "@/components/forms/store-forms";
import { getDashboardContext, getStoreOverview } from "@/lib/context";

export const metadata: Metadata = { title: "إعدادات المتجر" };

export default async function SettingsPage() {
  const context = await getDashboardContext();
  const { membership } = context;
  if (!membership) return null;
  const overview = await getStoreOverview(membership.storeId);
  const canManage = hasPermission(membership.role, membership.grants, "settings.manage");
  const currencyLabel = CURRENCIES.find((currency) => currency.code === overview.store.currency)?.labelAr ?? overview.store.currency;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>إعدادات المتجر</h1>
          <p>هوية متجرك، عملتك، وفوترة أساسية — تنعكس على كل وحدات المنصة لاحقاً.</p>
        </div>
        <div className="page-head__actions">
          <span className={`badge ${overview.store.status === "ACTIVE" ? "badge--success" : "badge--warning"}`}>
            <Icon name="dot" size={8} />
            {overview.store.status === "ACTIVE" ? "نشط" : "موقوف"}
          </span>
          <Link className="btn btn--outline btn--sm" href="/dashboard/team">
            <Icon name="users" size={15} />
            الفريق
          </Link>
        </div>
      </div>

      {!canManage ? (
        <PageBanner tone="info" icon="eye">
          لديك صلاحية عرض الإعدادات فقط. تعديل الإعدادات متاح لصاحب المتجر أو من يملك صلاحية الإدارة.
        </PageBanner>
      ) : null}

      <div className="settings-grid">
        <section className="settings-card">
          <h2>بيانات المتجر</h2>
          <p>كل ما تحفظه هنا يُستخدم في الفواتير والتقارير، ويُسجَّل التعديل في سجل التدقيق.</p>
          <StoreSettingsForm store={overview.store} canManage={canManage} />
        </section>

        <div className="dash-stack">
          <section className="settings-card">
            <div className="panel__head">
              <div>
                <h2>تعريف المتجر</h2>
                <p>معرّفات ثابتة لا تتغير</p>
              </div>
            </div>
            <dl className="meta-list">
              <div className="meta-row">
                <dt>اسم المتجر</dt>
                <dd>{overview.store.name}</dd>
              </div>
              <div className="meta-row">
                <dt>المعرّف الفريد</dt>
                <dd style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="mono muted">{overview.store.id.slice(0, 8)}…</span>
                  <CopyValue value={overview.store.id} label="نسخ" />
                </dd>
              </div>
              <div className="meta-row">
                <dt>العملة</dt>
                <dd>{currencyLabel}</dd>
              </div>
              <div className="meta-row">
                <dt>المنطقة الزمنية</dt>
                <dd className="mono">{overview.store.timezone}</dd>
              </div>
              <div className="meta-row">
                <dt>تاريخ الإنشاء</dt>
                <dd>
                  {new Intl.DateTimeFormat("ar-SY", { day: "numeric", month: "long", year: "numeric", timeZone: overview.store.timezone })
                    .format(new Date(overview.store.createdAt))}
                </dd>
              </div>
              <div className="meta-row">
                <dt>أعضاء المتجر</dt>
                <dd className="mj-num">{overview.store.memberCount}</dd>
              </div>
            </dl>
          </section>

          <section className="settings-card">
            <div className="panel__head">
              <div>
                <h2>أمان المتجر</h2>
                <p>مطبّق على الخادم وقاعدة البيانات</p>
              </div>
              <span className="badge badge--success"><Icon name="shieldCheck" size={12} /> مفعّل</span>
            </div>
            <div className="stack-2">
              <div className="notice-line">
                <Icon name="lock" size={15} />
                بيانات هذا المتجر معزولة بسياسات قاعدة بيانات، ولا يمكن الوصول إليها عبر متجر آخر.
              </div>
              <div className="notice-line">
                <Icon name="shield" size={15} />
                كل إجراء حساس في الإعدادات والفريق يُسجَّل مع الفاعل والوقت.
              </div>
            </div>
            <Link className="btn btn--outline btn--sm mt-3" href="/dashboard/team">
              إدارة الأدوار والصلاحيات
              <Icon name="chevronLeft" size={14} />
            </Link>
          </section>

          <section className="settings-card">
            <h2>المخزون والتنبيهات</h2>
            <p>تُستخدم لاحقاً عند إنشاء المنتجات.</p>
            <div className="notice-line">
              <Icon name="package" size={15} />
              حد التنبيه الحالي: <b className="mj-num" style={{ marginInline: 3 }}>{overview.store.lowStockThreshold}</b>
              وحدة. يمكن تعديله من النموذج. وحدات المنتجات والمخزون تُفعَّل في المرحلة الثانية.
            </div>
          </section>
        </div>
      </div>
    </>
  );
}