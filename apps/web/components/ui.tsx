import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export function Alert({
  tone = "danger",
  children,
}: {
  tone?: "danger" | "success" | "info" | "warning";
  children: ReactNode;
}) {
  const icons: Record<string, IconName> = {
    danger: "alert",
    success: "checkCircle",
    info: "info",
    warning: "alert",
  };
  return (
    <div className={`alert alert--${tone}`} role={tone === "danger" ? "alert" : "status"}>
      <Icon name={icons[tone]} size={17} />
      <div>{children}</div>
    </div>
  );
}

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <span className="field__error">{message}</span>;
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "؟";
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0].charAt(0)}${parts[1].charAt(0)}`;
}

export function RoleBadge({ role, label }: { role: string; label: string }) {
  return <span className={`role-pill role-pill--${role}`}>{label}</span>;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: IconName;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon name={icon} size={24} />
      </div>
      <h3>{title}</h3>
      {description ? <p>{description}</p> : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}

export function SetupProgress({ done, total }: { done: number; total: number }) {
  const percent = Math.round((done / total) * 100);
  return (
    <div>
      <div className="progress-meta">
        <span>اكتمال التأسيس</span>
        <b className="mj-num">{percent}%</b>
      </div>
      <div className="progress-line" aria-hidden="true">
        <i style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export function PageBanner({
  tone,
  icon = "info",
  children,
  action,
}: {
  tone: "success" | "warning" | "info";
  icon?: IconName;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className={`page-banner page-banner--${tone}`}>
      <Icon name={icon} size={17} />
      <span>{children}</span>
      {action ? <span className="page-banner__action">{action}</span> : null}
    </div>
  );
}