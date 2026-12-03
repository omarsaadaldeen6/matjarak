/**
 * Empty State Component for Matjarak
 * Shown when no data is available (empty lists, no results, etc.)
 * Optimized for mobile and desktop
 */

import React from "react";
import { LoadingSpinner } from "../loading-indicator";

type EmptyStateIcon =
  | "none"
  | "products"
  | "orders"
  | "customers"
  | "expenses"
  | "notifications"
  | "search";

type EmptyStateProps = {
  icon?: EmptyStateIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: "primary" | "secondary";
  };
  showSpinner?: boolean;
  className?: string;
};

const EmptyStateIcons: Record<EmptyStateIcon, React.ReactNode> = {
  none: (
    <svg
      className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm0 0v2m0-7.5a2.5 2.5 0 100 5v7.5m0-7.5h5a2.5 2.5 0 002.5-2.5a2.5 2.5 0 00-2.5-2.5h-5z" />
    </svg>
  ),
  products: (
    <svg
      className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.59" cy="8.59" r="1.25" />
      <circle cx="15.41" cy="5.41" r="1.25" />
      <line x1="3" y1="11" x2="21" y2="11" />
      <line x1="3" y1="16" x2="21" y2="16" />
    </svg>
  ),
  orders: (
    <svg
      className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M3 3l2 14a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2L7 5a5 5 0 0 1 5-5h2a5 5 0 0 1 5 5v3" />
      <polyline points="3 3 3 3 21 3 21 15 3 15" />
      <line x1="3" y1="7" x2="15" y2="7" />
      <line x1="3" y1="11" x2="21" y2="11" />
    </svg>
  ),
  customers: (
    <svg
      className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  ),
  expenses: (
    <svg
      className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M16 6h2a2 2 0 0 1 2 2v2" />
      <path d="M16 14h2a2 2 0 0 1 2 2v2" />
      <path d="M16 22h2a2 2 0 0 1 2 2v2" />
      <line x1="8" y1="12" x2="16" y2="12" />
      <line x1="12" y1="8" x2="12" y2="16" />
    </svg>
  ),
  notifications: (
    <svg
      className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3H6z" />
      <path d="M13.72 21a2 2 0 0 1-3.47 0" />
    </svg>
  ),
  search: (
    <svg
      className="w-12 h-12 text-gray-300 dark:text-gray-500 mx-auto mb-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="M21 21l-4.3-4.3" />
    </svg>
  ),
};

export const EmptyState = ({
  icon = "none",
  title,
  description,
  action,
  showSpinner = false,
  className,
}: EmptyStateProps) => {
  return (
    <div className={`
      p-8 text-center
      ${className}
      min-h-[250px]
      flex
      flex-col
      items-center
      justify-center
      gap-4
    `}>
      {showSpinner && (
        <LoadingSpinner size="lg" />
      )}
      {!showSpinner && (
        <EmptyStateIcons[icon as EmptyStateIcon] />
      )}
      <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100">
        {title}
      </h3>
      <p className="text-lg text-gray-500 dark:text-gray-400">
        {description}
      </p>
      {action && (
        <button
          onClick={action.onClick}
          className={`
            px-4 py-2 rounded-md text-sm font-medium
            ${action.variant === "primary"
              ? "bg-primary-600 text-white hover:bg-primary-700"
              : "border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-900"}
            focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2
          `}
        >
          {action.label}
        </button>
      )}
    </div>
  );
};