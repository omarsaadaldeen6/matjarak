/**
 * Error Boundary for Matjarak Frontend
 * Captures rendering errors in components and shows fallback UI
 */

import { useState, useEffect } from "react";

type ErrorBoundaryState = {
  hasError: boolean;
  error?: Error;
  info?: string;
};

type ErrorBoundaryProps = {
  onError?: (error: Error, info: string) => void;
  fallback?: React.ReactNode;
  retry?: () => void;
};

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: undefined, info: undefined };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error to external service
    const { onError } = this.props;
    if (onError) {
      onError(error, errorInfo.componentStack || "unknown");
    }
    // You could also report to an error monitoring service here
    console.error("Error caught by ErrorBoundary:", error, errorInfo);
  }

  render() {
    const { hasError, error } = this.state;

    if (!hasError) {
      return this.props.children;
    }

    const { fallback, retry } = this.props;

    // Render fallback UI
    if (fallback) {
      return <>{fallback}</>;
    }

    // Default fallback
    return (
      <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-600">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto flex items-center justify-center mb-4">
            <svg
              className="w-8 h-8 text-red-500 dark:text-red-400"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            حدث خطأ غير متوقع
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
            يرجى المحاولة مرة أخرى، وإذا استمر الخطأ يرجى التواصل مع الدعم الفني
          </p>
          {retry && (
            <button
              onClick={retry}
              className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:bg-primary-700 transition-colors"
            >
                إعادة المحاولة
            </button>
          )}
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;