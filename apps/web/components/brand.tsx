import type { SVGProps } from "react";

export function LogoMark({ size = 36, className = "", ...props }: SVGProps<SVGSVGElement> & { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      className={className}
      aria-hidden="true"
      {...props}
    >
      <rect width="96" height="96" rx="24" fill="currentColor" className="mj-logo-bg" />
      <path
        d="M25 74V36L48 59L71 36V74"
        fill="none"
        stroke="var(--mj-logo-stroke, #ffffff)"
        strokeWidth="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="21" r="6.5" fill="var(--mj-teal-500, #12b3a0)" />
    </svg>
  );
}

export function Logo({
  variant = "dark",
  size = 38,
  tagline = false,
  className = "",
}: {
  variant?: "dark" | "light";
  size?: number;
  tagline?: boolean;
  className?: string;
}) {
  return (
    <span className={`mj-logo mj-logo--${variant} ${className}`.trim()}>
      <LogoMark size={size} />
      <span className="mj-logo__text">
        <span className="mj-logo__name">متجرَك</span>
        {tagline ? <span className="mj-logo__tag">MATJARAK · منصة إدارة المتاجر</span> : null}
      </span>
    </span>
  );
}
