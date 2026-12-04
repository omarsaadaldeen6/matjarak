"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ROLE_LABELS_AR, type StoreRole } from "@matjarak/shared";
import { Logo } from "./brand";
import { Icon, type IconName } from "./icons";
import { logoutAction } from "../lib/actions/auth";
import { switchStoreAction } from "../lib/actions/store";

interface NavItem {
  href: string;
  label: string;
  icon: IconName;
  locked?: boolean;
}

const NAV_GROUPS: { label: string; items: NavItem[] }[] = [
  {
    label: "العمل اليومي",
    items: [
      { href: "/dashboard", label: "لوحة التحكم", icon: "home" },
      { href: "/dashboard/orders", label: "الطلبات", icon: "bag", locked: true },
      { href: "/dashboard/products", label: "المنتجات", icon: "package", locked: true },
      { href: "/dashboard/categories", label: "التصنيفات", icon: "grid" },
      { href: "/dashboard/inventory", label: "المخزون", icon: "layers", locked: true },
      { href: "/dashboard/customers", label: "العملاء", icon: "users", locked: true },
    ],
  },
  {
    label: "الإدارة",
    items: [
      { href: "/dashboard/team", label: "الفريق والصلاحيات", icon: "shield" },
      { href: "/dashboard/invoices", label: "الفواتير", icon: "receipt", locked: true },
      { href: "/dashboard/expenses", label: "المصروفات", icon: "wallet", locked: true },
      { href: "/dashboard/reports", label: "التقارير", icon: "chart", locked: true },
      { href: "/dashboard/settings", label: "إعدادات المتجر", icon: "settings" },
    ],
  },
];

const PAGE_TITLES: { match: string; title: string }[] = [
  { match: "/dashboard/team", title: "الفريق والصلاحيات" },
  { match: "/dashboard/categories", title: "التصنيفات" },
  { match: "/dashboard/settings", title: "إعدادات المتجر" },
  { match: "/dashboard/profile", title: "ملفي الشخصي" },
  { match: "/dashboard", title: "لوحة التحكم" },
];

export function DashboardShell({
  children,
  user,
  storeName,
  storeRole,
  memberships,
  verified,
  setupDone,
  setupTotal,
}: {
  children: ReactNode;
  user: { fullName: string; email: string; platformRole: "USER" | "SUPER_ADMIN" };
  storeName: string;
  storeRole: StoreRole;
  memberships: { id: string; name: string }[];
  verified: boolean;
  setupDone: number;
  setupTotal: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const currentTitle = PAGE_TITLES.find((item) => pathname === item.match || (item.match !== "/dashboard" && pathname.startsWith(item.match)))?.title ?? "لوحة التحكم";

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const percent = Math.round((setupDone / setupTotal) * 100);

  return (
    <div className="app-shell">
      {open ? <div className="sidebar-scrim" onClick={() => setOpen(false)} aria-hidden="true" /> : null}
      <aside className={`sidebar ${open ? "is-open" : ""}`} aria-label="التنقل الجانبي">
        <div className="sidebar__brand">
          <Link href="/dashboard" aria-label="لوحة التحكم">
            <Logo variant="light" size={34} />
          </Link>
          <button type="button" className="sidebar__close" onClick={() => setOpen(false)} aria-label="إغلاق القائمة">
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="sidebar-store">
          <div className="sidebar-store__label">المتجر الحالي</div>
          <div className="sidebar-store__row">
            <span className="sidebar-store__logo">{storeName.trim().charAt(0) || "م"}</span>
            <div style={{ minWidth: 0, width: "100%" }}>
              {memberships.length > 1 ? (
                <form action={switchStoreAction}>
                  <select
                    name="storeId"
                    defaultValue={memberships.find((item) => item.name === storeName)?.id}
                    aria-label="تبديل المتجر"
                    onChange={(event) => event.currentTarget.form?.requestSubmit()}
                  >
                    {memberships.map((item) => (
                      <option value={item.id} key={item.id}>{item.name}</option>
                    ))}
                  </select>
                </form>
              ) : (
                <div className="sidebar-store__name">{storeName}</div>
              )}
              <div className="sidebar-store__meta">{ROLE_LABELS_AR[storeRole]} · متجر واحد</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label}>
              <div className="nav-group__label">{group.label}</div>
              {group.items.map((item) => {
                const isActive = pathname === item.href;
                if (item.locked) {
                  return (
                    <span className="nav-item is-locked" key={item.href} aria-disabled="true" title="يُفعَّل في المرحلة القادمة">
                      <Icon name={item.icon} size={18} />
                      {item.label}
                      <span className="nav-item__soon">قريباً</span>
                    </span>
                  );
                }
                return (
                  <Link className={`nav-item ${isActive ? "is-active" : ""}`} href={item.href} key={item.href}>
                    <Icon name={item.icon} size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
          {user.platformRole === "SUPER_ADMIN" ? (
            <div>
              <div className="nav-group__label">المنصة</div>
              <Link className={`nav-item ${pathname.startsWith("/admin") ? "is-active" : ""}`} href="/admin">
                <Icon name="building" size={18} />
                إدارة المنصة
              </Link>
            </div>
          ) : null}
        </nav>

        <div className="sidebar__progress">
          <div className="sidebar__progress-head">
            <span>جاهزية المتجر</span>
            <b className="mj-num">{percent}%</b>
          </div>
          <div className="sidebar__bar" aria-hidden="true"><i style={{ width: `${percent}%` }} /></div>
          <p>{percent === 100 ? "الأساس مكتمل — جاهز للمرحلة الثانية" : "أكمل خطوات التأسيس لبداية سليمة"}</p>
        </div>

        <div className="sidebar__foot">
          <div className="sidebar-user">
            <span className="sidebar-user__avatar">{user.fullName.trim().charAt(0)}</span>
            <div style={{ minWidth: 0 }}>
              <Link href="/dashboard/profile" className="sidebar-user__name" style={{ color: "#fff" }}>{user.fullName}</Link>
              <div className="sidebar-user__role">{user.email}</div>
            </div>
            <form action={logoutAction}>
              <button type="submit" className="sidebar-user__logout" aria-label="تسجيل الخروج" title="تسجيل الخروج">
                <Icon name="logout" size={17} />
              </button>
            </form>
          </div>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button type="button" className="topbar__menu" onClick={() => setOpen(true)} aria-label="فتح القائمة">
            <Icon name="menu" size={21} />
          </button>
          <div className="topbar__crumb">
            <span>{storeName}</span>
            <Icon name="chevronLeft" size={13} />
            <b>{currentTitle}</b>
          </div>
          <div className="topbar__search" aria-disabled="true" title="البحث يُفعَّل مع وحدات المبيعات">
            <Icon name="search" size={15} />
            بحث سريع…
            <kbd>قريباً</kbd>
          </div>
          {!verified ? (
            <Link href="/dashboard/profile" className="badge badge--warning" style={{ height: 30 }}>
              <Icon name="alert" size={13} />
              أكّد بريدك
            </Link>
          ) : (
            <span className="topbar__verified">
              <Icon name="shieldCheck" size={13} />
              موثّق
            </span>
          )}
          <span className="topbar__bell" title="الإشعارات — المرحلة القادمة" aria-hidden="true">
            <Icon name="bell" size={19} />
          </span>
        </header>
        <main className="page-wrap">{children}</main>
      </div>
    </div>
  );
}