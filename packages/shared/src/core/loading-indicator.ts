/**
 * Loading Indicator Component for Matjarak
 * Spinner and skeleton components with design tokens
 */

import React from "react";

export const LoadingSpinner = ({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) => {
  const sizes = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16",
  };

  return (
    <div
      className={`
        ${sizes[size]}
        animate-spin
        border-2 border-primary-200 dark:border-primary-800 rounded-full
      `}
    />
  );
};

export const Skeleton = ({
  width,
  height,
  className,
}: {
  width?: string;
  height?: string;
  className?: string;
}) => {
  const defaultWidth = "w-full";
  const defaultHeight = "h-6";

  return (
    <div
      className={`
        ${width || defaultWidth}
        ${height || defaultHeight}
        bg-neutral-200 dark:bg-neutral-700
        rounded-md
        animate-pulse
        ${className}
      `}
    />
  );
};

export const SkeletonText = ({
  lines = 3,
  className,
}: {
  lines?: number;
  className?: string;
}) => {
  const lineHeight = "1.5rem";
  const lineHeightAr = "1.625rem";

  const linesArray = Array.from({ length: lines }, () => (
    <span key={null} className="mb-1.5" />
  ));

  return (
    <div className={`
      ${className}
      space-y-1.5
    `}>
      {linesArray.map((_, i) => (
        <span
          key={i}
          className={`
            h-6 w-full rounded-md
            bg-neutral-200 dark:bg-neutral-700
            animate-pulse
            ${i === 0 && "w-3/4"}
            ${i === 1 && "w-1/2"}
            ${i === 2 && "w-1/4"}
          `}
        />
      ))}
    </div>
  );
};