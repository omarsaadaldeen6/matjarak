/**
 * Theme Configuration for Matjarak
 * Supports light and dark modes with Arabic language optimization
 */

import { COLORS, type ColorKey, type BGColor, type TextColor } from "./colors";
import { typography } from "./typography";
import { spacing } from "./spacing";

export type ThemeMode = "light" | "dark";

export interface ThemeConfig {
  mode: ThemeMode;
  colors: typeof COLORS;
  typography: typeof typography;
  spacing: typeof spacing;
  direction: "ltr" | "rtl";
  fontFamily: keyof typeof typography.fontFamily;
}

// Default light theme
export const LIGHT_THEME: ThemeConfig = {
  mode: "light",
  colors: COLORS,
  typography,
  spacing,
  direction: "ltr",
  fontFamily: "arabic",
};

// Default dark theme
export const DARK_THEME: ThemeConfig = {
  mode: "dark",
  colors: COLORS,
  typography,
  spacing,
  direction: "ltr",
  fontFamily: "arabic",
};

// Theme switch based on system preference
export const systemTheme = (): ThemeMode => {
  if (typeof window === "undefined") return "light";
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "dark" : "light";
};

// Currency formatting
export const formatCurrency = (
  amount: number,
  currencyCode: string,
  options: { showSymbol?: boolean; locale?: string } = {}
): string => {
  const { showSymbol = true, locale = "ar-SY" } = options;

  const currencySymbols: Record<string, string> = {
    SYP: "£",
    SAR: "﷼",
    AED: "د.إ",
    USD: "$",
    EUR: "€",
    EGP: "ج.م",
    JOD: "ج.د",
    IQD: "ف.ع",
    KWD: "ك.د",
    QAR: "ر.ق",
    OMR: "ر.ع",
    BHD: "د.ب",
    MAD: "د.م.",
    DZD: "د.ج.",
    TND: "د.ت.",
    LYD: "د.ل.",
    LBP: "ل.ل.",
    TRY: "₺",
  };

  const symbol = currencySymbols[currencyCode] || currencyCode;
  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currencyCode,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return showSymbol ? `${symbol}${formatted.slice(1)}` : formatted.slice(1);
};

// Number formatting without currency
export const formatNumber = (
  value: number,
  options: { locale?: string; notation?: "compact" | "scientific" } = {}
): string => {
  const { locale = "ar-SY", notation } = options;
  return new Intl.NumberFormat(locale, { notation }).format(value);
};

// Date formatting for Arabic locale
export const formatDate = (
  date: Date | string | number,
  options: { locale?: string; type?: "short" | "medium" | "long" } = {}
): string => {
  const { locale = "ar-SY", type = "medium" } = options;
  return new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: type,
    year: type.includes("long") ? "numeric" : undefined,
  }).format(new Date(date));
};

// Time formatting
export const formatTime = (
  date: Date | string | number,
  options: { locale?: string; format?: "12h" | "24h" } = {}
): string => {
  const { locale = "ar-SY", format = "12h" } = options;
  const hour = new Date(date).getHours();
  const minutes = new Date(date).getMinutes();
  const ampm = hour >= 12 ? "م" : "ص";
  const hour12 = hour % 12 || 12;

  if (format === "24h") {
    return new Intl.DateTimeFormat(locale, {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(date));
  }

  return `${hour12}:${minutes.toString().padStart(2, "0")} ${ampm}`;
};