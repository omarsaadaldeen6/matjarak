"use client";

import { useActionState } from "react";
import { Icon } from "../icons";
import { Alert } from "../ui";
import { SubmitButton } from "./submit-button";
import { initialActionState } from "../../lib/action-utils";
import {
  forgotPasswordAction,
  loginAction,
  registerAction,
  resetPasswordAction,
  verifyEmailAction,
} from "../../lib/actions/auth";

export function LoginForm({
  next,
  notices = [],
}: {
  next?: string;
  notices?: { tone: "success" | "info" | "warning" | "danger"; text: string }[];
}) {
  const [state, action] = useActionState(loginAction, initialActionState);
  return (
    <form action={action} className="form-stack" noValidate>
      {notices.map((notice) => (
        <Alert key={notice.text} tone={notice.tone}>{notice.text}</Alert>
      ))}
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <div className="field">
        <label className="field__label" htmlFor="email">البريد الإلكتروني</label>
        <div className="input-wrap">
          <span className="input-wrap__icon"><Icon name="mail" size={18} /></span>
          <input
            id="email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder="name@store.com"
            className={`input ${state.fieldErrors?.email ? "is-invalid" : ""}`}
            required
          />
        </div>
        {state.fieldErrors?.email ? <span className="field__error">{state.fieldErrors.email}</span> : null}
      </div>
      <div className="field">
        <div className="auth-links">
          <label className="field__label" htmlFor="password">كلمة المرور</label>
          <a href="/forgot-password">نسيت كلمة المرور؟</a>
        </div>
        <div className="input-wrap">
          <span className="input-wrap__icon"><Icon name="lock" size={18} /></span>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••••"
            className={`input ${state.fieldErrors?.password ? "is-invalid" : ""}`}
            required
          />
        </div>
        {state.fieldErrors?.password ? <span className="field__error">{state.fieldErrors.password}</span> : null}
      </div>
      <SubmitButton variant="primary" className="btn--lg btn--block" icon="arrowLeft">
        تسجيل الدخول
      </SubmitButton>
      <div className="auth-security">
        <Icon name="shield" size={14} />
        جلسة مشفّرة · حماية من المحاولات المتكررة · بياناتك معزولة لكل متجر
      </div>
    </form>
  );
}

export function RegisterForm() {
  const [state, action] = useActionState(registerAction, initialActionState);
  return (
    <form action={action} className="form-stack" noValidate>
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      <div className="field">
        <label className="field__label" htmlFor="fullName">الاسم الكامل</label>
        <input
          id="fullName"
          name="fullName"
          autoComplete="name"
          placeholder="مثال: سامر الحلبي"
          className={`input ${state.fieldErrors?.fullName ? "is-invalid" : ""}`}
          required
        />
        {state.fieldErrors?.fullName ? <span className="field__error">{state.fieldErrors.fullName}</span> : null}
      </div>
      <div className="field">
        <label className="field__label" htmlFor="reg-email">البريد الإلكتروني</label>
        <div className="input-wrap">
          <span className="input-wrap__icon"><Icon name="mail" size={18} /></span>
          <input
            id="reg-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder="name@store.com"
            className={`input ${state.fieldErrors?.email ? "is-invalid" : ""}`}
            required
          />
        </div>
        {state.fieldErrors?.email ? <span className="field__error">{state.fieldErrors.email}</span> : null}
      </div>
      <div className="field">
        <label className="field__label" htmlFor="reg-password">كلمة المرور</label>
        <div className="input-wrap">
          <span className="input-wrap__icon"><Icon name="lock" size={18} /></span>
          <input
            id="reg-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="10 محارف على الأقل"
            className={`input ${state.fieldErrors?.password ? "is-invalid" : ""}`}
            required
          />
        </div>
        {state.fieldErrors?.password ? (
          <span className="field__error">{state.fieldErrors.password}</span>
        ) : (
          <span className="field__hint">10 محارف على الأقل، تتضمن حرفاً ورقماً</span>
        )}
      </div>
      <label className="checkbox-row">
        <input type="checkbox" name="acceptTerms" />
        <span>
          أوافق على <a href="/terms">شروط الاستخدام</a> و<a href="/privacy">سياسة الخصوصية</a>، وأتحمّل مسؤولية بيانات متجري.
        </span>
      </label>
      {state.fieldErrors?.acceptTerms ? <span className="field__error">{state.fieldErrors.acceptTerms}</span> : null}
      <SubmitButton variant="primary" className="btn--lg btn--block" icon="arrowLeft">
        إنشاء الحساب
      </SubmitButton>
      <div className="auth-security">
        <Icon name="shield" size={14} />
        كلمة المرور تُخزَّن بتشفير Argon2id ولا نطّلع عليها أبداً
      </div>
    </form>
  );
}

export function ForgotForm() {
  const [state, action] = useActionState(forgotPasswordAction, initialActionState);
  if (state.success) {
    return (
      <div className="auth-success-card">
        <div className="auth-success-card__icon"><Icon name="mail" size={28} /></div>
        <h2>تحقّق من بريدك</h2>
        <p>{state.success}</p>
        <a className="btn btn--outline" href="/login">العودة لتسجيل الدخول</a>
      </div>
    );
  }
  return (
    <form action={action} className="form-stack" noValidate>
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      <div className="field">
        <label className="field__label" htmlFor="forgot-email">البريد الإلكتروني</label>
        <div className="input-wrap">
          <span className="input-wrap__icon"><Icon name="mail" size={18} /></span>
          <input
            id="forgot-email"
            name="email"
            type="email"
            dir="ltr"
            autoComplete="email"
            placeholder="name@store.com"
            className={`input ${state.fieldErrors?.email ? "is-invalid" : ""}`}
            required
          />
        </div>
        {state.fieldErrors?.email ? <span className="field__error">{state.fieldErrors.email}</span> : null}
      </div>
      <SubmitButton variant="primary" className="btn--lg btn--block" icon="send">
        إرسال رابط الاستعادة
      </SubmitButton>
      <p className="field__hint text-center">
        الرابط صالح لمدة 30 دقيقة ولمرة واحدة فقط، ويُبطل كل الجلسات عند الاستخدام.
      </p>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [state, action] = useActionState(resetPasswordAction, initialActionState);
  return (
    <form action={action} className="form-stack" noValidate>
      <input type="hidden" name="token" value={token} />
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      <div className="field">
        <label className="field__label" htmlFor="new-password">كلمة المرور الجديدة</label>
        <div className="input-wrap">
          <span className="input-wrap__icon"><Icon name="lock" size={18} /></span>
          <input
            id="new-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="10 محارف على الأقل"
            className={`input ${state.fieldErrors?.password ? "is-invalid" : ""}`}
            required
          />
        </div>
        {state.fieldErrors?.password ? (
          <span className="field__error">{state.fieldErrors.password}</span>
        ) : (
          <span className="field__hint">اختر كلمة مرور قوية لا تستخدمها في مواقع أخرى</span>
        )}
      </div>
      <SubmitButton variant="primary" className="btn--lg btn--block" icon="key">
        تعيين كلمة المرور
      </SubmitButton>
    </form>
  );
}

export function VerifyEmailForm({ token }: { token: string }) {
  const [state, action] = useActionState(verifyEmailAction, initialActionState);
  if (state.success) {
    return (
      <div className="auth-success-card">
        <div className="auth-success-card__icon"><Icon name="checkCircle" size={30} /></div>
        <h2>تم تأكيد البريد</h2>
        <p>{state.success}</p>
        <a className="btn btn--primary" href="/dashboard">الانتقال إلى لوحة التحكم</a>
      </div>
    );
  }
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="token" value={token} />
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      <p className="muted small">
        اضغط الزر أدناه لتأكيد ملكية بريدك الإلكتروني. سنستخدمه لتنبيهات الأمان وإشعارات المتجر.
      </p>
      <SubmitButton variant="primary" className="btn--lg btn--block" icon="shield">
        تأكيد البريد الإلكتروني
      </SubmitButton>
    </form>
  );
}