/**
 * Alert/Toast Component for Matjarak
 * Success, error, warning, and info messages
 */

import React from "react";

type AlertType = "success" | "error" | "warning" | "info";

type AlertProps = {
  type: AlertType;
  message: string;
  duration?: number;
  onClose?: () => void;
};

const AlertTypes: Record<AlertType, { bg: string; color: string; icon: string }> = {
  success: {
    bg: "rgba(34, 197, 94, 0.15)",
    color: "#16A34A",
    icon: "✓",
  },
  error: {
    bg: "rgba(220, 38, 38, 0.15)",
    color: "#DC2626",
    icon: "✗",
  },
  warning: {
    bg: "rgba(245, 158, 11, 0.15)",
    color: "#F59E0B",
    icon: "⚠",
  },
  info: {
    bg: "rgba(29, 68, 216, 0.15)",
    color: "#1D4ED8",
    icon: "ℹ",
  },
};

export const Alert = ({
  type,
  message,
  duration = 5000,
  onClose,
}: AlertProps) => {
  const [isVisible, setIsVisible] = React.useState(true);
  const [showClose, setShowClose] = React.useState(true);

  React.useEffect(() => {
    const timer = setTimeout(() => setIsVisible(false), duration);
    return () => clearTimeout(timer);
  }, [duration]);

  return (
    <div
      role="alert"
      className={`
        px-4 py-3 rounded-md border
        ${AlertTypes[type].bg}
        ${AlertTypes[type].color}
        ${isVisible ? "show" : "hidden"}
        transition-all duration-300
        ${AlertTypes[type].color}
        ${showClose ? "cursor-pointer" : ""}
      `}
    >
      <span className="flex items-start">
        <span className="text-${AlertTypes[type].color} mr-2 flex-shrink-0">
          {AlertTypes[type].icon}
        </span>
        <span className="flex-1">${message}</span>
      </span>
      {showClose && (
        <button
          onClick={() => {
            setIsVisible(false);
            onClose?.();
          }}
          className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity"
          aria-label="Close alert"
        >
          <svg
            className="w-4 h-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
};