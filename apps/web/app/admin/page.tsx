import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import type { AdminOverviewDto } from "@matjarak/shared";
import { Logo } from "@/components/brand";
import { Icon } from "@/components/icons";
import { logoutAction } from "@/lib/actions/auth";
import { apiFetch, UnauthorizedError } from "@/lib/api";
import { getMe } from "@/lib/context";

export const metadata: Metadata = { title: "إدارة المنصة" };

export default async function AdminPage() {
  let me;
  try {
    me = await getMe();
  } catch (error) {
    if (error instanceof UnauthorizedError) redirect("/login?expired=1");
    throw error;
  }
  if (me.user.platformRole !== "SUPER_ADMIN") redirect("/dashboard");

  const overview = await apiFetch<AdminOverviewDto>("/admin/overview");
  const hasStore = me.memberships.length > 0;

  return (
    <div className="admin-shell">
      <header className="admin-header">
        <div className="mj-container admin-header__inner">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="متجرَك">
              <Logo variant="light" size={34} />
            </Link>
            <span className="admin-header__tag">
              <Icon name="shieldCheck" size={12} />
              مساحة المنصة
            </span>
          </div>
          <div className="admin-header__actions">
            <span className="small" style={{ color: "#a9bfc6" }}>{me.user.fullName}</span>
            <Link className="btn btn--outline btn--sm" href={hasStore ? "/dashboard" : "/"}>
              {hasStore ? "لوحة متجري" : "الرئيسية"}
            </Link>
            <form action={logoutAction}>
              <button type="submit" className="btn btn--outline btn--sm">
                <Icon name="logout" size={14} />
                خروج
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="admin-body">
        <div className="mj-container">
          <div className="admin-head">
            <div>
              <h1>نظرة المنصة</h1>
              <p>قراءة فقط — أدوات إدارة المنصة الكاملة تُضاف في مرحلة لاحقة وفق الصلاحيات.</p>
            </div>
            <span className="badge badge--navy"><Icon name="shield" size={12} /> وصول محمي</span>
          </div>

          <div className="stat-grid">
            <div className="stat-card">
              <div className="stat-card__top">
                <span className="stat-card__label">إجمالي المستخدمين</span>
                <span className="stat-card__icon stat-card__icon--navy"><Icon name="users" size={17} /></span>
              </div>
              <div className="stat-card__value mj-num">{overview.counts.users}</div>
              <div className="stat-card__note">حسابات مسجّلة على المنصة</div>
            </div>
            <div className="stat-card">
              <div className="stat-card__top">
                <span className="stat-card__label">المتاجر</span>
                <span className="stat-card__icon stat-card__icon--teal"><Icon name="store" size={17} /></span>
              </div>
              <div className="stat-card__value mj-num">{overview.counts.stores}</div>
              <div className="stat-card__note">متاجر غير محذوفة</div>
            </div>
            <div className="stat-card">
              <div className="stat-card__top">
                <span className="stat-card__label">بريد موثّق</span>
                <span className="stat-card__icon stat-card__icon--violet"><Icon name="mail" size={17} /></span>
              </div>
              <div className="stat-card__value mj-num">{overview.counts.verifiedUsers}</div>
              <div className="stat-card__note">حسابات أكّدت بريدها</div>
            </div>
            <div className="stat-card">
              <div className="stat-card__top">
                <span className="stat-card__label">جلسات نشطة</span>
                <span className="stat-card__icon stat-card__icon--amber"><Icon name="key" size={17} /></span>
              </div>
              <div className="stat-card__value mj-num">{overview.counts.activeSessions}</div>
              <div className="stat-card__note">جلسات غير منتهية أو ملغاة</div>
            </div>
          </div>

          <div className="admin-grid">
            <section className="panel">
              <div className="panel__head">
                <div>
                  <h2>أحدث المتاجر</h2>
                  <p>آخر المتاجر المنشأة على المنصة</p>
                </div>
                <span className="badge badge--neutral">{overview.recentStores.length}</span>
              </div>
              {overview.recentStores.length === 0 ? (
                <div className="notice-line"><Icon name="info" size={15} /> لا متاجر بعد.</div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>المتجر</th><th>المالك</th><th>تاريخ الإنشاء</th></tr></thead>
                    <tbody>
                      {overview.recentStores.map((store) => (
                        <tr key={store.id}>
                          <td>
                            <div className="cell-primary">{store.name}</div>
                            <div className="cell-sub mono">{store.slug}</div>
                          </td>
                          <td>{store.ownerName ?? "—"}</td>
                          <td className="cell-sub">
                            {new Intl.DateTimeFormat("ar-SY", { day: "numeric", month: "short", year: "numeric" })
                              .format(new Date(store.createdAt))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="panel">
              <div className="panel__head">
                <div>
                  <h2>أحدث المستخدمين</h2>
                  <p>آخر الحسابات المسجّلة</p>
                </div>
                <span className="badge badge--neutral">{overview.recentUsers.length}</span>
              </div>
              {overview.recentUsers.length === 0 ? (
                <div className="notice-line"><Icon name="info" size={15} /> لا مستخدمون بعد.</div>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead><tr><th>المستخدم</th><th>تاريخ التسجيل</th></tr></thead>
                    <tbody>
                      {overview.recentUsers.map((user) => (
                        <tr key={user.id}>
                          <td>
                            <div className="table__person">
                              <span className="avatar" style={{ width: 29, height: 29, fontSize: 9.5 }}>{user.fullName.trim().slice(0, 2)}</span>
                              <div>
                                <div className="cell-primary">{user.fullName}</div>
                                <div className="cell-sub" dir="ltr">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="cell-sub">
                            {new Intl.DateTimeFormat("ar-SY", { day: "numeric", month: "short", year: "numeric" })
                              .format(new Date(user.createdAt))}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          <div className="admin-note">
            <Icon name="shieldCheck" size={14} />
            كل وصول إلى هذه المساحة محمي بدور SUPER_ADMIN ويُتحقق منه على الخادم لكل طلب.
          </div>
        </div>
      </main>
    </div>
  );
}