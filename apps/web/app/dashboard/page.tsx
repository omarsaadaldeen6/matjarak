import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import {
  ROLE_LABELS_AR,
  hasPermission,
  type AuditActivityDto,
  type MemberDto,
} from "@matjarak/shared";
import { Icon } from "@/components/icons";
import { PageBanner, SetupProgress } from "@/components/ui";
import { apiFetch } from "@/lib/api";
import { getDashboardContext, getStoreOverview } from "@/lib/context";

export const metadata: Metadata = { title: "لوحة التحكم" };

const ACTION_LABELS: Record<string, string> = {
  "store.created": "أنشأ المتجر",
  "store.updated": "حدّث إعدادات المتجر",
  "member.invited": "أرسل دعوة لموظف جديد",
  "invitation.accepted": "انضم إلى فريق المتجر",
  "member.updated": "حدّث صلاحيات موظف",
  "member.deactivated": "أوقف عضوية موظف",
  "category.created": "أنشأ تصنيفاً",
  "category.updated": "حدّث تصنيفاً",
  "category.activated": "فعّل تصنيفاً",
  "category.deactivated": "عطّل تصنيفاً",
  "category.reordered": "غيّر ترتيب التصنيفات",
  "category.deleted": "حذف تصنيفاً",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const context = await getDashboardContext();
  if (!context.membership) redirect("/onboarding");
  const { membership, user } = context;
  const overview = await getStoreOverview(membership.storeId);

  const canViewTeam = hasPermission(membership.role, membership.grants, "members.view");
  const canInvite = hasPermission(membership.role, membership.grants, "members.invite");
  const canManageSettings = hasPermission(membership.role, membership.grants, "settings.manage");

  const [members, activity] = await Promise.all([
    canViewTeam ? apiFetch<MemberDto[]>(`/stores/${membership.storeId}/members`) : Promise.resolve([] as MemberDto[]),
    apiFetch<AuditActivityDto[]>(`/stores/${membership.storeId}/activity`).catch(() => [] as AuditActivityDto[]),
  ]);

  const dateText = new Intl.DateTimeFormat("ar-SY", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: membership.store.timezone,
  }).format(new Date());

  const setupSteps = [
    {
      done: true,
      title: "تم إنشاء المتجر",
      description: `العملة ${overview.store.currency} · ${overview.store.timezone}`,
      href: canManageSettings ? "/dashboard/settings" : undefined,
      action: "الإعدادات",
    },
    {
      done: overview.setup.emailVerified,
      title: "تأكيد البريد الإلكتروني",
      description: overview.setup.emailVerified ? "بريدك موثّق لتنبيهات الأمان" : "خطوة ضرورية لأمان الحساب والإشعارات",
      href: "/dashboard/profile",
      action: "تأكيد الآن",
    },
    {
      done: overview.setup.hasTeam,
      title: "دعوة أول موظف",
      description: overview.setup.hasTeam ? `الفريق الحالي ${overview.stats.members} عضواً` : "امنح كل موظف شاشته وصلاحياته",
      href: canInvite ? "/dashboard/team" : undefined,
      action: canInvite ? "دعوة" : undefined,
    },
  ];
  const doneCount = setupSteps.filter((step) => step.done).length;
  const totalCount = setupSteps.length;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>مرحباً، {user.fullName.split(" ")[0]}</h1>
          <p>{dateText} · هذه حالة متجرك الفعلية اليوم.</p>
        </div>
        <div className="page-head__actions">
          <Link className="btn btn--outline btn--sm" href="/dashboard/settings">
            <Icon name="settings" size={15} />
            إعدادات المتجر
          </Link>
          {canInvite ? (
            <Link className="btn btn--primary btn--sm" href="/dashboard/team">
              <Icon name="plus" size={15} />
              دعوة موظف
            </Link>
          ) : null}
        </div>
      </div>

      {params.joined === "1" ? (
        <PageBanner tone="success" icon="checkCircle">
          تم قبول الدعوة وانضمامك إلى المتجر. صلاحياتك محددة بدورك الحالي — أهلًا بك في الفريق.
        </PageBanner>
      ) : null}
      {!overview.setup.emailVerified ? (
        <PageBanner
          tone="warning"
          icon="alert"
          action={<Link className="btn btn--ghost btn--sm" href="/dashboard/profile">تأكيد البريد</Link>}
        >
          بريدك الإلكتروني غير مؤكد بعد. التأكيد يحمي حسابك ويضمن وصول إشعارات الأمان.
        </PageBanner>
      ) : null}

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-card__top">
            <span className="stat-card__label">أعضاء الفريق</span>
            <span className="stat-card__icon stat-card__icon--teal"><Icon name="users" size={17} /></span>
          </div>
          <div className="stat-card__value mj-num">{overview.stats.members}<small>عضو</small></div>
          <div className="stat-card__note">عضويات نشطة في هذا المتجر فقط</div>
        </div>
        <div className="stat-card stat-card--pending">
          <div className="stat-card__top">
            <span className="stat-card__label">طلبات اليوم</span>
            <span className="stat-card__icon stat-card__icon--navy"><Icon name="bag" size={17} /></span>
          </div>
          <div className="stat-card__value mj-num">{overview.stats.ordersToday}</div>
          <div className="stat-card__note">واجهة المبيعات في المرحلة الثانية</div>
        </div>
        <div className="stat-card stat-card--pending">
          <div className="stat-card__top">
            <span className="stat-card__label">المنتجات</span>
            <span className="stat-card__icon stat-card__icon--violet"><Icon name="package" size={17} /></span>
          </div>
          <div className="stat-card__value mj-num">{overview.stats.products}</div>
          <div className="stat-card__note">إدارة المنتجات في المرحلة الثانية</div>
        </div>
        <div className="stat-card stat-card--pending">
          <div className="stat-card__top">
            <span className="stat-card__label">العملاء</span>
            <span className="stat-card__icon stat-card__icon--amber"><Icon name="user" size={17} /></span>
          </div>
          <div className="stat-card__value mj-num">{overview.stats.customers}</div>
          <div className="stat-card__note">ملفات العملاء في المرحلة الثانية</div>
        </div>
      </div>

      <div className="dash-grid">
        <div className="dash-stack">
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>تأسيس متجرك</h2>
                <p>أكمل الأساس قبل إدخال بيانات المبيعات</p>
              </div>
              <span className={`badge ${doneCount === totalCount ? "badge--success" : "badge--teal"}`}>
                {doneCount} / {totalCount} خطوات
              </span>
            </div>
            <div style={{ marginBottom: 18 }}>
              <SetupProgress done={doneCount} total={totalCount} />
            </div>
            <div className="onboarding-list">
              {setupSteps.map((step) => (
                <div className={`onboarding-item ${step.done ? "onboarding-item--done" : ""}`} key={step.title}>
                  <span className="onboarding-item__check">
                    <Icon name={step.done ? "check" : "circle"} size={14} />
                  </span>
                  <div>
                    <b>{step.title}</b>
                    <span>{step.description}</span>
                  </div>
                  {!step.done && step.href ? (
                    <Link className="btn btn--soft btn--sm onboarding-item__action" href={step.href}>
                      {step.action}
                    </Link>
                  ) : step.done && step.href ? (
                    <Link className="onboarding-item__action muted small" href={step.href}>عرض</Link>
                  ) : null}
                </div>
              ))}
              <div className="onboarding-item" style={{ opacity: 0.72 }}>
                <span className="onboarding-item__check"><Icon name="clock" size={14} /></span>
                <div>
                  <b>وحدات المبيعات والمخزون</b>
                  <span>المرحلة الثانية — الطلبات، المنتجات، والعملاء</span>
                </div>
                <span className="badge badge--neutral" style={{ marginInlineStart: "auto" }}>قريباً</span>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>آخر النشاط</h2>
                <p>سجل تدقيق حقيقي لعمليات هذا المتجر</p>
              </div>
              <span className="badge badge--neutral"><Icon name="shield" size={12} /> موثّق</span>
            </div>
            {activity.length === 0 ? (
              <div className="notice-line">
                <Icon name="info" size={16} />
                لا نشاطات بعد. ستظهر هنا كل عمليات الإعداد والفريق والطلبات الحساسة.
              </div>
            ) : (
              <div className="activity-list">
                {activity.map((item) => (
                  <div className="activity-item" key={item.id}>
                    <span className="activity-item__dot" />
                    <div>
                      <b>{ACTION_LABELS[item.action] ?? item.action}</b>
                      <span>
                        {item.actorName ?? "النظام"}
                        {item.actorRole && item.actorRole in ROLE_LABELS_AR
                          ? ` · ${ROLE_LABELS_AR[item.actorRole as keyof typeof ROLE_LABELS_AR]}`
                          : ""}
                        {" · "}
                        {new Intl.DateTimeFormat("ar-SY", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: membership.store.timezone,
                        }).format(new Date(item.createdAt))}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="dash-stack">
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>إجراءات سريعة</h2>
                <p>أكثر ما تحتاجه الآن</p>
              </div>
            </div>
            <div className="quick-grid">
              {canInvite ? (
                <Link className="quick-action" href="/dashboard/team">
                  <span className="quick-action__icon"><Icon name="send" size={16} /></span>
                  <span>دعوة موظف<small>بالبريد والصلاحيات</small></span>
                </Link>
              ) : null}
              <Link className="quick-action" href="/dashboard/profile">
                <span className="quick-action__icon"><Icon name="user" size={16} /></span>
                <span>ملفي الشخصي<small>البريد والأمان</small></span>
              </Link>
              {canManageSettings ? (
                <Link className="quick-action" href="/dashboard/settings">
                  <span className="quick-action__icon"><Icon name="settings" size={16} /></span>
                  <span>إعدادات المتجر<small>العملة والفواتير</small></span>
                </Link>
              ) : null}
              <Link className="quick-action" href="/dashboard/team">
                <span className="quick-action__icon"><Icon name="shield" size={16} /></span>
                <span>الأدوار والصلاحيات<small>من يرى ماذا</small></span>
              </Link>
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>فريق المتجر</h2>
                <p>{overview.stats.members} عضويات نشطة</p>
              </div>
              {canViewTeam ? <Link className="panel__link" href="/dashboard/team">إدارة <Icon name="chevronLeft" size={13} /></Link> : null}
            </div>
            {canViewTeam ? (
              <>
                <div className="team-mini">
                  {members.slice(0, 5).map((member, index) => (
                    <span className={`avatar ${index % 2 === 1 ? "avatar--sand" : ""}`} key={member.id} title={member.fullName}>
                      {member.fullName.trim().slice(0, 2)}
                    </span>
                  ))}
                  {members.length > 5 ? <span className="avatar avatar--sand">+{members.length - 5}</span> : null}
                  <span className="team-mini__label">أنت و{Math.max(0, members.length - 1)} من فريقك</span>
                </div>
                <div className="stack-2 mt-4">
                  {members.slice(0, 3).map((member) => (
                    <div className="flex items-center gap-3" key={member.id}>
                      <span className="avatar" style={{ width: 28, height: 28, fontSize: 9 }}>{member.fullName.trim().slice(0, 2)}</span>
                      <div style={{ minWidth: 0 }}>
                        <div className="strong small truncate">{member.fullName}</div>
                        <div className="muted" style={{ fontSize: 10 }}>{ROLE_LABELS_AR[member.role]}</div>
                      </div>
                      <span className={`badge ${member.isActive ? "badge--success" : "badge--neutral"}`} style={{ marginInlineStart: "auto", height: 20, fontSize: 9.5 }}>
                        {member.isActive ? "نشط" : "موقوف"}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="notice-line">
                <Icon name="shield" size={16} />
                عرض بيانات الفريق متاح لأصحاب المتاجر والمديرين حسب الصلاحيات.
              </div>
            )}
          </section>

          <section className="panel" style={{ background: "linear-gradient(160deg,#0e2c39,#0a2029)", borderColor: "#17414f" }}>
            <div style={{ color: "#fff" }}>
              <div className="flex items-center gap-2" style={{ marginBottom: 10 }}>
                <Icon name="sparkles" size={17} style={{ color: "var(--mj-teal-400)" }} />
                <b style={{ fontSize: 13.5 }}>المرحلة التالية</b>
              </div>
              <p style={{ fontSize: 11.5, color: "#a9bfc6", lineHeight: 1.9 }}>
                الطلبات، المنتجات، المخزون، والعملاء هي الخطوة القادمة. أساس الأمان والمتاجر
                والفريق جاهز ليستقبلها دون إعادة تصميم.
              </p>
              <div className="flex gap-2" style={{ marginTop: 14 }}>
                <span className="badge" style={{ background: "rgba(18,179,160,.14)", color: "var(--mj-teal-400)" }}>عزل متاجر ✓</span>
                <span className="badge" style={{ background: "rgba(18,179,160,.14)", color: "var(--mj-teal-400)" }}>أدوار ✓</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}