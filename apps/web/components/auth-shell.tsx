import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./brand";
import { Icon } from "./icons";

export function AuthShell({
  children,
  headline,
  lead,
}: {
  children: ReactNode;
  headline?: ReactNode;
  lead?: string;
}) {
  return (
    <div className="auth-shell">
      <aside className="auth-aside">
        <div className="auth-aside__inner">
          <Link href="/" aria-label="متجرَك">
            <Logo variant="light" size={40} tagline />
          </Link>
          <div className="auth-aside__content">
            <h1>
              {headline ?? (
                <>
                  كل متجرك…
                  <br />
                  في <em>مكان واحد</em> يحميه
                </>
              )}
            </h1>
            <p className="auth-aside__lead">
              {lead ??
                "مبيعات، مخزون، فريق وفواتير — بصلاحيات دقيقة وعزل بيانات كامل لكل متجر. ابدأ من الأساس الصحيح."}
            </p>
            <ul className="auth-points">
              <li><Icon name="shieldCheck" size={17} /> عزل بيانات على مستوى قاعدة البيانات لكل متجر</li>
              <li><Icon name="users" size={17} /> أدوار جاهزة وصلاحيات قابلة للتخصيص لكل موظف</li>
              <li><Icon name="chart" size={17} /> أرقام حقيقية من متجرك، بلا بيانات وهمية</li>
              <li><Icon name="globe" size={17} /> عربي بالكامل ويعمل على الهاتف كتطبيق</li>
            </ul>
          </div>
          <div className="auth-aside__quote">
            <Icon name="shield" size={16} />
            جلسات مشفّرة، كلمات مرور Argon2id، وسجل تدقيق لكل إجراء حساس.
          </div>
        </div>
      </aside>
      <main className="auth-panel">
        <div className="auth-panel__top">
          <Link href="/" aria-label="العودة للرئيسية">
            <Logo size={32} />
          </Link>
        </div>
        {children}
        <div className="auth-security">
          <Icon name="lock" size={13} />
          اتصال آمن — لا نطّلع على كلمة مرورك أبداً
        </div>
      </main>
    </div>
  );
}