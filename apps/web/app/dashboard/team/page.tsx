import Link from "next/link";
import type { Metadata } from "next";
import {
  ROLE_DESCRIPTIONS_AR,
  ROLE_LABELS_AR,
  hasPermission,
  type InvitationDto,
  type MemberDto,
} from "@matjarak/shared";
import { Icon } from "@/components/icons";
import { EmptyState } from "@/components/ui";
import { InviteForm, MemberEditor } from "@/components/forms/store-forms";
import { apiFetch } from "@/lib/api";
import { getDashboardContext } from "@/lib/context";

export const metadata: Metadata = { title: "الفريق والصلاحيات" };

function invitationStatus(invitation: InvitationDto): { label: string; tone: string } {
  if (invitation.acceptedAt) return { label: "مقبولة", tone: "badge--success" };
  if (invitation.revokedAt) return { label: "ملغاة", tone: "badge--danger" };
  if (new Date(invitation.expiresAt).getTime() < Date.now()) return { label: "منتهية", tone: "badge--neutral" };
  return { label: "بانتظار القبول", tone: "badge--warning" };
}

export default async function TeamPage() {
  const context = await getDashboardContext();
  const { membership, user } = context;
  if (!membership) return null;
  const canView = hasPermission(membership.role, membership.grants, "members.view");
  const canInvite = hasPermission(membership.role, membership.grants, "members.invite");
  const canManage = hasPermission(membership.role, membership.grants, "members.manage");

  if (!canView) {
    return (
      <>
        <div className="page-head">
          <div>
            <h1>الفريق والصلاحيات</h1>
            <p>عرض وإدارة أعضاء هذا المتجر.</p>
          </div>
        </div>
        <div className="panel">
          <EmptyState
            icon="shield"
            title="لا تملك صلاحية عرض الفريق"
            description="هذه الصفحة متاحة لأصحاب المتاجر والمديرين. تواصل مع صاحب المتجر إذا كنت تحتاج وصولاً إضافياً."
            action={<Link className="btn btn--outline btn--sm" href="/dashboard">العودة للوحة التحكم</Link>}
          />
        </div>
      </>
    );
  }

  const [members, invitations] = await Promise.all([
    apiFetch<MemberDto[]>(`/stores/${membership.storeId}/members`),
    apiFetch<InvitationDto[]>(`/stores/${membership.storeId}/invitations`).catch(() => [] as InvitationDto[]),
  ]);

  const pending = invitations.filter(
    (invitation) => !invitation.acceptedAt && !invitation.revokedAt && new Date(invitation.expiresAt).getTime() > Date.now(),
  );

  return (
    <>
      <div className="page-head">
        <div>
          <h1>الفريق والصلاحيات</h1>
          <p>{members.length} عضواً في المتجر · {pending.length} دعوة معلّقة. كل صلاحية تُفحص على الخادم.</p>
        </div>
        <div className="page-head__actions">
          {canInvite ? (
            <a className="btn btn--primary btn--sm" href="#invite">
              <Icon name="send" size={15} />
              دعوة موظف
            </a>
          ) : (
            <span className="badge badge--neutral">العرض فقط — لا تملك صلاحية الدعوة</span>
          )}
        </div>
      </div>

      {canInvite ? (
        <section className="panel" id="invite" style={{ marginBottom: 16 }}>
          <div className="panel__head">
            <div>
              <h2>دعوة عضو جديد</h2>
              <p>الدعوة تُربط ببريد الموظف وتنتهي صلاحيتها بعد 7 أيام.</p>
            </div>
            <span className="badge badge--teal"><Icon name="mail" size={12} /> إرسال بالبريد</span>
          </div>
          <InviteForm canInvite={canInvite} inviterRole={membership.role} />
        </section>
      ) : null}

      <div className="dash-grid">
        <div className="dash-stack">
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>أعضاء المتجر</h2>
                <p>اضغط على العضو لعرض دوره وصلاحياته وتعديلها.</p>
              </div>
              <span className="badge badge--neutral">{members.length} عضو</span>
            </div>
            <div className="member-list">
              {members.map((member) => {
                const isSelf = member.userId === user.id;
                const targetIsManager = member.role === "manager";
                const canRole = canManage && membership.role === "owner";
                return (
                  <MemberEditor
                    key={member.id}
                    member={member}
                    canManage={canManage}
                    canChangeRole={canRole}
                    canDeactivate={canManage && (!targetIsManager || membership.role === "owner")}
                    isSelf={isSelf}
                  />
                );
              })}
            </div>
            <div className="notice-line mt-4">
              <Icon name="shieldCheck" size={16} />
              إخفاء صفحة عن الموظف لا يكفي للحماية: كل طلب يتحقق من العضوية والصلاحية على الخادم،
              وكل الاستعلامات معزولة على مستوى قاعدة البيانات.
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>الدعوات</h2>
                <p>آخر 100 دعوة أُرسلت من هذا المتجر</p>
              </div>
              <span className="badge badge--teal">{pending.length} معلّقة</span>
            </div>
            {invitations.length === 0 ? (
              <EmptyState
                icon="mail"
                title="لا دعوات بعد"
                description="عند دعوة موظف ستظهر هنا حالة الدعوة وتاريخ انتهائها."
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>البريد</th>
                      <th>الدور</th>
                      <th>الحالة</th>
                      <th>تنتهي في</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invitations.map((invitation) => {
                      const status = invitationStatus(invitation);
                      return (
                        <tr key={invitation.id}>
                          <td className="cell-primary" dir="ltr" style={{ textAlign: "start" }}>{invitation.email}</td>
                          <td><span className={`role-pill role-pill--${invitation.role}`}>{ROLE_LABELS_AR[invitation.role]}</span></td>
                          <td><span className={`badge ${status.tone}`}>{status.label}</span></td>
                          <td className="cell-sub">
                            {new Intl.DateTimeFormat("ar-SY", { day: "numeric", month: "short", year: "numeric", timeZone: membership.store.timezone })
                              .format(new Date(invitation.expiresAt))}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="dash-stack">
          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>الأدوار الجاهزة</h2>
                <p>صلاحيات أساسية لكل وظيفة</p>
              </div>
            </div>
            <div className="stack-2">
              {(Object.keys(ROLE_DESCRIPTIONS_AR) as (keyof typeof ROLE_DESCRIPTIONS_AR)[]).map((role) => (
                <div key={role} className="flex items-start gap-3" style={{ padding: "9px 4px", borderBottom: "1px solid var(--mj-line)" }}>
                  <span className={`role-pill role-pill--${role}`} style={{ flex: "none", marginTop: 2 }}>{ROLE_LABELS_AR[role]}</span>
                  <span className="small muted">{ROLE_DESCRIPTIONS_AR[role]}</span>
                </div>
              ))}
            </div>
            <div className="notice-line mt-4">
              <Icon name="info" size={15} />
              يمكن منح صلاحية إضافية لفرد دون تغيير دوره. لا يمكن لأي مدير منح صلاحية لا يملكها.
            </div>
          </section>

          <section className="panel">
            <div className="panel__head">
              <div>
                <h2>حالة المتجر</h2>
                <p>معلومات سريعة</p>
              </div>
            </div>
            <dl className="meta-list">
              <div className="meta-row"><dt>دورك الحالي</dt><dd>{ROLE_LABELS_AR[membership.role]}</dd></div>
              <div className="meta-row"><dt>عدد صلاحياتك</dt><dd className="mj-num">{membership.effectivePermissions.length}</dd></div>
              <div className="meta-row"><dt>الموظفون النشطون</dt><dd className="mj-num">{members.filter((member) => member.isActive).length}</dd></div>
            </dl>
          </section>
        </div>
      </div>
    </>
  );
}