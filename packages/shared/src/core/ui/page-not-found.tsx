/**
 * 404 Page Not Found Component for Matjarak
 * Responsive design for mobile and desktop
 */

import React from "react";
import { LoadingSpinner } from "../loading-indicator";

export const PageNotFound = () => {
  return (
    <div className="min-h-screen bg-background p-6 md:p-8">
      <div className="max-w-2xl mx-auto text-center">
        <div className="w-32 h-32 mx-auto mb-8 flex items-center justify-center">
          <svg
            className="w-16 h-16 text-gray-400 dark:text-gray-600"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              className="opacity-20"
            />
            <path
              className="stroke-current"
              d="M15 3l6 6l-6 6"
            />
          </svg>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          صفحة غير موجودة
        </h1>

        <p className="text-lg text-gray-500 dark:text-gray-400 mb-8">
          الصفحة التي تبحث عنها غير متاحة أو تم نقلها.
        </p>

        <div className="max-w-md mx-auto">
          <button
            onClick={() => window.history.back()}
            className="w-full py-3 px-4 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:bg-primary-700 transition-colors text-lg"
          >
            العودة للصفحة السابقة
          </button>
        </div>
      </div>
    </div>
  );
};