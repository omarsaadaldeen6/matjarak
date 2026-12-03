"use client";

import { useActionState, useState } from "react";
import {
  CURRENCIES,
  TIMEZONES,
  PERMISSIONS,
  PERMISSION_GROUPS_AR,
  PERMISSION_LABELS_AR,
  ROLE_LABELS_AR,
  ROLE_PERMISSIONS,
  invitableRoles,
  type MemberDto,
  type StoreDto,
  type StoreRole,
} from "@matjarak/shared";
import { Icon } from "../icons";
import { Alert } from "../ui";
import { initialActionState } from "../../lib/action-utils";
import { SubmitButton, ConfirmSubmitButton } from "./submit-button";
import { createStoreAction, updateStoreAction } from "../../lib/actions/store";
import {
  acceptInvitationAction,
  inviteMemberAction,
  updateMemberAction,
  deactivateMemberAction,
} from "../../lib/actions/team";
import { resendVerificationAction } from "../../lib/actions/auth";

const EXTRA_GROUPS = [
  ...PERMISSION_GROUPS_AR,
  {
    key: "general",
    label: "عام",
    permissions: PERMISSIONS.filter((permission) => !PERMISSION_GROUPS_AR.some((group) => group.permissions.includes(permission))),
  },
];

export function StoreCreateForm() {
  const [state, action] = useActionState(createStoreAction, initialActionState);
  return (
    <form action={action} className="form-stack" noValidate>
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      <div className="field">
        <label className="field__label" htmlFor="store-name">اسم المتجر</label>
        <div className="input-wrap">
          <span className="input-wrap__icon"><Icon name="store" size={18} /></span>
          <input
            id="store-name"
            name="name"
            placeholder="مثال: متجر النور"
            className={`input ${state.fieldErrors?.name ? "is-invalid" : ""}`}
            required
          />
        </div>
        {state.fieldErrors?.name ? <span className="field__error">{state.fieldErrors.name}</span> : null}
        <span className="field__hint">سيظهر هذا الاسم في الفواتير ودعوات الفريق، ويمكن تغييره لاحقاً.</span>
      </div>
      <div className="form-grid form-grid--2">
        <div className="field">
          <label className="field__label" htmlFor="store-currency">عملة المتجر</label>
          <select id="store-currency" name="currency" className="select" defaultValue="SYP">
            {CURRENCIES.map((currency) => (
              <option value={currency.code} key={currency.code}>
                {currency.labelAr} ({currency.code})
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label className="field__label" htmlFor="store-timezone">المنطقة الزمنية</label>
          <select id="store-timezone" name="timezone" className="select" defaultValue="Asia/Damascus">
            {TIMEZONES.map((timezone) => (
              <option value={timezone} key={timezone}>{timezone}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="notice-line">
        <Icon name="info" size={16} />
        يمكنك تعديل الاسم والعملة والمنطقة الزمنية من إعدادات المتجر. كل بياناتك تبقى معزولة عن بقية المتاجر.
      </div>
      <SubmitButton variant="primary" className="btn--lg btn--block" icon="plus">
        إنشاء المتجر والانتقال للوحة التحكم
      </SubmitButton>
    </form>
  );
}

export function StoreSettingsForm({ store, canManage }: { store: StoreDto; canManage: boolean }) {
  const [state, action] = useActionState(updateStoreAction, initialActionState);
  return (
    <form action={action}>
      {state.error ? <div className="mb-3" style={{ marginBottom: 16 }}><Alert tone="danger">{state.error}</Alert></div> : null}
      {state.success ? <div style={{ marginBottom: 16 }}><Alert tone="success">{state.success}</Alert></div> : null}
      <fieldset disabled={!canManage} style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
        <div className="settings-section">
          <div className="settings-section__title">الهوية والاتصال</div>
          <div className="form-grid">
            <div className="field">
              <label className="field__label" htmlFor="settings-name">اسم المتجر</label>
              <input
                id="settings-name"
                name="name"
                defaultValue={store.name}
                className={`input ${state.fieldErrors?.name ? "is-invalid" : ""}`}
                required
              />
              {state.fieldErrors?.name ? <span className="field__error">{state.fieldErrors.name}</span> : null}
            </div>
            <div className="form-grid form-grid--2">
              <div className="field">
                <label className="field__label" htmlFor="settings-phone">هاتف المتجر</label>
                <input
                  id="settings-phone"
                  name="phone"
                  type="tel"
                  dir="ltr"
                  defaultValue={store.phone ?? ""}
                  placeholder="+963 9xx xxx xxx"
                  className={`input ${state.fieldErrors?.phone ? "is-invalid" : ""}`}
                />
                {state.fieldErrors?.phone ? <span className="field__error">{state.fieldErrors.phone}</span> : null}
              </div>
              <div className="field">
                <label className="field__label" htmlFor="settings-address">العنوان</label>
                <input
                  id="settings-address"
                  name="address"
                  defaultValue={store.address ?? ""}
                  placeholder="المدينة، الحي، الشارع"
                  className={`input ${state.fieldErrors?.address ? "is-invalid" : ""}`}
                />
                {state.fieldErrors?.address ? <span className="field__error">{state.fieldErrors.address}</span> : null}
              </div>
            </div>
          </div>
        </div>

        <div className="settings-section">
          <div className="settings-section__title">المحلي والفواتير</div>
          <div className="form-grid form-grid--2">
            <div className="field">
              <label className="field__label" htmlFor="settings-currency">العملة</label>
              <select id="settings-currency" name="currency" className="select" defaultValue={store.currency}>
                {CURRENCIES.map((currency) => (
                  <option value={currency.code} key={currency.code}>{currency.labelAr} ({currency.code})</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="settings-timezone">المنطقة الزمنية</label>
              <select id="settings-timezone" name="timezone" className="select" defaultValue={store.timezone}>
                {TIMEZONES.map((timezone) => (
                  <option value={timezone} key={timezone}>{timezone}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="settings-prefix">بادئة رقم الفاتورة</label>
              <input
                id="settings-prefix"
                name="invoicePrefix"
                dir="ltr"
                defaultValue={store.invoicePrefix}
                className={`input ${state.fieldErrors?.invoicePrefix ? "is-invalid" : ""}`}
                style={{ textTransform: "uppercase" }}
              />
              {state.fieldErrors?.invoicePrefix ? <span className="field__error">{state.fieldErrors.invoicePrefix}</span> : null}
              <span className="field__hint">حتى 8 أحرف إنجليزية أو أرقام، مثل INV أو STORE1.</span>
            </div>
            <div className="field">
              <label className="field__label" htmlFor="settings-threshold">حد تنبيه نقص المخزون</label>
              <input
                id="settings-threshold"
                name="lowStockThreshold"
                type="number"
                min={0}
                max={100000}
                defaultValue={store.lowStockThreshold}
                className={`input ${state.fieldErrors?.lowStockThreshold ? "is-invalid" : ""}`}
              />
              {state.fieldErrors?.lowStockThreshold ? <span className="field__error">{state.fieldErrors.lowStockThreshold}</span> : null}
            </div>
            <div className="field">
              <label className="field__label" htmlFor="settings-language">لغة الواجهة المفضلة</label>
              <select id="settings-language" name="language" className="select" defaultValue={store.language}>
                <option value="ar">العربية</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>
      </fieldset>
      <div className="settings-actions">
        <span className="small muted">
          {canManage ? "التغييرات تُسجَّل في سجل التدقيق." : "لا تملك صلاحية تعديل الإعدادات — يمكنك العرض فقط."}
        </span>
        {canManage ? (
          <SubmitButton variant="primary" icon="check">حفظ التغييرات</SubmitButton>
        ) : null}
      </div>
    </form>
  );
}

function PermissionPicker({
  role,
  selected,
  disabled = false,
  name = "permissions",
}: {
  role: StoreRole;
  selected: string[];
  disabled?: boolean;
  name?: string;
}) {
  const base = new Set(ROLE_PERMISSIONS[role]);
  return (
    <div className="permission-groups">
      {EXTRA_GROUPS.map((group) => (
        <div className="perm-group" key={group.key}>
          <div className="perm-group__title">{group.label}</div>
          <div className="perm-group__items">
            {group.permissions.map((permission) => {
              const isBase = base.has(permission);
              const checked = isBase || selected.includes(permission);
              return (
                <label className={`perm-check ${isBase ? "is-locked" : ""}`} key={permission}>
                  <input type="checkbox" name={name} value={permission} defaultChecked={checked} disabled={disabled || isBase} />
                  <span>{PERMISSION_LABELS_AR[permission]}</span>
                </label>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function InviteForm({
  canInvite,
  inviterRole,
}: {
  canInvite: boolean;
  inviterRole: StoreRole;
}) {
  const [role, setRole] = useState<Exclude<StoreRole, "owner">>("sales");
  const [state, action] = useActionState(inviteMemberAction, initialActionState);
  const allowedRoles = inviterRole === "owner" ? invitableRoles : invitableRoles.filter((item) => item !== "manager");
  if (!canInvite) return null;

  return (
    <form action={action} className="invite-card-ui" noValidate>
      {state.error ? <div style={{ marginBottom: 14 }}><Alert tone="danger">{state.error}</Alert></div> : null}
      {state.success ? <div style={{ marginBottom: 14 }}><Alert tone="success">{state.success}</Alert></div> : null}
      <div className="invite-grid">
        <div className="field">
          <label className="field__label" htmlFor="invite-email">بريد الموظف</label>
          <input
            id="invite-email"
            name="email"
            type="email"
            dir="ltr"
            placeholder="employee@store.com"
            className={`input ${state.fieldErrors?.email ? "is-invalid" : ""}`}
            required
          />
          {state.fieldErrors?.email ? <span className="field__error">{state.fieldErrors.email}</span> : null}
        </div>
        <div className="field">
          <label className="field__label" htmlFor="invite-role">الدور</label>
          <select
            id="invite-role"
            name="role"
            className="select"
            value={role}
            onChange={(event) => setRole(event.target.value as Exclude<StoreRole, "owner">)}
          >
            {allowedRoles.map((item) => (
              <option value={item} key={item}>{ROLE_LABELS_AR[item]}</option>
            ))}
          </select>
        </div>
      </div>
      <details className="invite-perms">
        <summary><Icon name="plus" size={13} /> صلاحيات إضافية (اختياري)</summary>
        <p className="field__hint" style={{ marginBottom: 10 }}>
          صلاحيات الدور الأساسية مضمّنة تلقائياً. أضف فقط ما يحتاجه الموظف فعلاً — لا تمنح أكثر من اللازم.
        </p>
        <PermissionPicker role={role} selected={[]} />
      </details>
      <div className="form-actions">
        <span className="form-note"><Icon name="clock" size={13} /> الدعوة صالحة 7 أيام</span>
        <SubmitButton variant="primary" icon="send">إرسال الدعوة</SubmitButton>
      </div>
    </form>
  );
}

export function MemberEditor({
  member,
  canManage,
  canChangeRole,
  canDeactivate = true,
  isSelf,
}: {
  member: MemberDto;
  canManage: boolean;
  canChangeRole: boolean;
  canDeactivate?: boolean;
  isSelf: boolean;
}) {
  const initialRole = member.role as StoreRole;
  const [role, setRole] = useState<StoreRole>(initialRole);
  const [state, action] = useActionState(updateMemberAction, initialActionState);
  const roleLocked = !canManage || member.role === "owner" || !canChangeRole;

  return (
    <details className="member-card">
      <summary className="member-card__summary">
        <span className="member-card__avatar">{member.fullName.trim().slice(0, 2)}</span>
        <div>
          <div className="member-card__name">{member.fullName}{isSelf ? " (أنت)" : ""}</div>
          <div className="member-card__email">{member.email}</div>
        </div>
        <div className="member-card__meta">
          <span className={`role-pill role-pill--${member.role}`}>{ROLE_LABELS_AR[member.role]}</span>
          <span className={`badge ${member.isActive ? "badge--success" : "badge--neutral"}`}>
            {member.isActive ? "نشط" : "موقوف"}
          </span>
          <Icon name="chevronDown" size={16} className="member-card__chevron" />
        </div>
      </summary>
      <div className="member-card__body">
        {member.role === "owner" ? (
          <div className="owner-note">
            <Icon name="crown" size={16} />
            صاحب المتجر يملك كل الصلاحيات. لا يمكن تعديل دوره أو إيقافه.
          </div>
        ) : (
          <>
            {state.error ? <div style={{ marginBottom: 14 }}><Alert tone="danger">{state.error}</Alert></div> : null}
            {state.success ? <div style={{ marginBottom: 14 }}><Alert tone="success">{state.success}</Alert></div> : null}
            <form action={action}>
              <input type="hidden" name="memberId" value={member.id} />
              <div className="member-form-grid">
                <div className="stack-3">
                  <div className="field">
                    <label className="field__label" htmlFor={`role-${member.id}`}>الدور</label>
                    <select
                      id={`role-${member.id}`}
                      name="role"
                      className="select"
                      value={role}
                      disabled={roleLocked}
                      onChange={(event) => setRole(event.target.value as StoreRole)}
                    >
                      {invitableRoles.map((item) => (
                        <option value={item} key={item}>{ROLE_LABELS_AR[item]}</option>
                      ))}
                    </select>
                  </div>
                  <label className="checkbox-row">
                    <input type="checkbox" name="isActive" defaultChecked={member.isActive} disabled={!canManage} />
                    <span>عضوية نشطة — يمكنه الدخول إلى المتجر</span>
                  </label>
                  <div className="field__hint">
                    {canManage ? "يُسجَّل كل تعديل في سجل التدقيق." : "لا تملك صلاحية إدارة هذا الموظف."}
                  </div>
                </div>
                <div>
                  <div className="perm-group__title" style={{ marginBottom: 8 }}>
                    الصلاحيات {role !== member.role ? `(حسب دور ${ROLE_LABELS_AR[role]})` : ""}
                  </div>
                  <PermissionPicker role={role} selected={member.grants} disabled={!canManage} />
                </div>
              </div>
              {canManage ? (
                <div className="form-actions">
                  <SubmitButton variant="primary" icon="check">حفظ التعديلات</SubmitButton>
                </div>
              ) : null}
            </form>
            {canManage && canDeactivate && !isSelf ? (
              <form action={deactivateMemberAction} className="member-actions">
                <input type="hidden" name="memberId" value={member.id} />
                <span className="small muted">
                  إيقاف العضوية يمنع الموظف من الدخول فوراً، لكنه يحفظ سجله في المتجر.
                </span>
                <ConfirmSubmitButton
                  message={`هل تريد إيقاف عضوية ${member.fullName}؟`}
                >
                  إيقاف العضوية
                </ConfirmSubmitButton>
              </form>
            ) : null}
          </>
        )}
      </div>
    </details>
  );
}

export function AcceptInvitationForm({ token, email }: { token: string; email: string }) {
  const [state, action] = useActionState(acceptInvitationAction, initialActionState);
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="token" value={token} />
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      <div className="invite-card__meta">
        <span className="badge badge--neutral">مسجّل الدخول</span>
        <span className="badge badge--teal"><Icon name="mail" size={12} /> {email}</span>
      </div>
      <Alert tone="info">
        يجب أن تطابق هذه الدعوة بريدك المسجّل. إن كانت موجهة لبريد آخر، سجّل الدخول بالحساب الصحيح.
      </Alert>
      <SubmitButton variant="primary" className="btn--lg btn--block" icon="users">
        قبول الدعوة والانضمام
      </SubmitButton>
    </form>
  );
}

export function ResendVerificationForm({ verified }: { verified: boolean }) {
  const [state, action] = useActionState(resendVerificationAction, initialActionState);
  if (verified) return null;
  return (
    <form action={action} className="stack-3">
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      {state.success ? <Alert tone="success">{state.success}</Alert> : null}
      <SubmitButton variant="outline" icon="mail">إعادة إرسال رسالة التأكيد</SubmitButton>
    </form>
  );
}

export function CopyValue({ value, label }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="btn btn--ghost btn--sm"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } catch {
          setCopied(false);
        }
      }}
    >
      <Icon name={copied ? "check" : "copy"} size={14} />
      {copied ? "تم النسخ" : (label ?? "نسخ")}
    </button>
  );
}