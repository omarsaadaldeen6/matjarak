"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Icon, type IconName } from "../icons";

export function SubmitButton({
  children,
  variant = "primary",
  className = "",
  icon,
  disabled = false,
}: {
  children: ReactNode;
  variant?: "primary" | "dark" | "outline" | "ghost" | "danger" | "soft";
  className?: string;
  icon?: IconName;
  disabled?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={`btn btn--${variant} ${className} ${pending ? "is-loading" : ""}`.trim()}
      disabled={pending || disabled}
    >
      {pending ? <span className="btn__spinner" aria-hidden="true" /> : icon ? <Icon name={icon} size={17} /> : null}
      {children}
    </button>
  );
}

export function ConfirmSubmitButton({
  children,
  message,
  variant = "danger",
  className = "btn--sm",
  icon = "trash",
}: {
  children: ReactNode;
  message: string;
  variant?: "primary" | "dark" | "outline" | "ghost" | "danger" | "soft";
  className?: string;
  icon?: IconName;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className={`btn btn--${variant} ${className} ${pending ? "is-loading" : ""}`.trim()}
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      {pending ? <span className="btn__spinner" aria-hidden="true" /> : <Icon name={icon} size={15} />}
      {children}
    </button>
  );
}