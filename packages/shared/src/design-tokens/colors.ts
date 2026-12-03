/**
 * Color Tokens for Matjarak
 * Primary palette based on Arabic market preferences
 * All colors accessible in light and dark themes
 */

export const COLORS = {
  // Brand/Primary colors
  primary: {
    50: "#F0F4FF",
    100: "#E4E9FB",
    200: "#C8D0F0",
    300: "#A8B5E0",
    400: "#889BE5",
    500: "#6A80DA", // Primary action
    600: "#5068C5",
    700: "#364DAE",
    800: "#1D34A8",
    900: "#041BA6",
    950: "#000F5C",
  },

  // Secondary actions
  secondary: {
    50: "#FAFAFF",
    100: "#F0F1FF",
    200: "#E5E7FF",
    300: "#D0D5FF",
    400: "#B8BCFF",
    500: "#98A0FF",
    600: "#7480FF",
    700: "#5160FF",
    800: "#2E40FF",
    900: "#0A1BFF",
  },

  // Semantic colors
  success: {
    50: "#F0FDF4",
    100: "#DCFCE7",
    200: "#A7F3D0",
    300: "#67E86D",
    400: "#22C55E",
    500: "#16A34A",
    600: "#15803D",
    700: "#166534",
    800: "#14532D",
    900: "#164E35",
  },

  error: {
    50: "#FEF2F2",
    100: "#FECACA",
    200: "#FCA5A5",
    300: "#F87171",
    400: "#EF4444",
    500: "#DC2626",
    600: "#B91C1C",
    700: "#991B1B",
    800: "#7F1D1D",
    900: "#4F1010",
  },

  warning: {
    50: "#FFFBEB",
    100: "#FEF3C7",
    200: "#FDE68A",
    300: "#FCD34D",
    400: "#FBBf30",
    500: "#F59E0B",
    600: "#D97706",
    700: "#B45309",
    800: "#92400E",
    900: "#78350F",
  },

  info: {
    50: "#EFF6FF",
    100: "#D1EDFF",
    200: "#A5D8FF",
    300: "#7ACCF2",
    400: "#4F95D8",
    500: "#1D4ED8",
    600: "#1E40AF",
    700: "#253155",
    800: "#1E3A8A",
    900: "#1E293B",
  },

  // Neutral/Background colors
  neutral: {
    50: "#FAFAFF",
    100: "#F0F4FF",
    200: "#E4E9FB",
    300: "#C8D0F0",
    400: "#A8B5E0",
    500: "#889BE5",
    600: "#6A80DA",
    700: "#5068C5",
    800: "#364DAE",
    900: "#1D34A8",
    950: "#041BA6",
  },

  // Surface colors
  surface: {
    primary: "#FFFFFF",
    secondary: "#F8FAFC",
    tertiary: "#F1F5F9",
    quaternary: "#E2E8F0",
    inverse: "#0F172A",
    muted: "#F1F5F9",
  },

  // Text colors
  text: {
    primary: "#0F172A",
    secondary: "#475569",
    tertiary: "#64748B",
    quaternary: "#94A3B8",
    inverse: "#F8FAFC",
  },

  // Border colors
  border: {
    default: "#CBD5E1",
    focus: "#3B82F6",
    disabled: "#E2E8F0",
  },

  // Background variants
  bg: {
    primary: "#FFFFFF",
    secondary: "#F8FAFC",
    tertiary: "#F1F5F9",
    card: "#FFFFFF",
    muted: "#F1F5F9",
  },

  // Border radius
  radius: {
    none: "0",
    sm: "0.125rem",
    md: "0.25rem",
    lg: "0.5rem",
    full: "9999px",
  },

  // Shadows
  shadow: {
    sm: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    md: "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
    lg: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
    xl: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    inner: "inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)",
  },

  // Opacity
  opacity: {
    25: "0.25",
    50: "0.5",
    75: "0.75",
  },
} as const;

export type ColorKey = keyof typeof COLORS;
export type ColorShade = keyof typeof COLORS.primary;
export type SemanticColor = "success" | "error" | "warning" | "info";
export type NeutralColor = keyof typeof COLORS.neutral;
export type SurfaceColor = keyof typeof COLORS.surface;
export type TextColor = keyof typeof COLORS.text;
export type BorderColor = keyof typeof COLORS.border;
export type BGColor = keyof typeof COLORS.bg;
export type RadiusKey = keyof typeof COLORS.radius;
export type ShadowKey = keyof typeof COLORS.shadow;
export type OpacityKey = keyof typeof COLORS.opacity;

// Light mode default
export const COLOR_MODE = "light";

// CSS variables helper
export const designTokensCSS = `
:root {
  --color-primary-50: ${COLORS.primary[50]};
  --color-primary-100: ${COLORS.primary[100]};
  --color-primary-200: ${COLORS.primary[200]};
  --color-primary-300: ${COLORS.primary[300]};
  --color-primary-400: ${COLORS.primary[400]};
  --color-primary-500: ${COLORS.primary[500]};
  --color-primary-600: ${COLORS.primary[600]};
  --color-primary-700: ${COLORS.primary[700]};
  --color-primary-800: ${COLORS.primary[800]};
  --color-primary-900: ${COLORS.primary[900]};

  --color-secondary-50: ${COLORS.secondary[50]};
  --color-secondary-100: ${COLORS.secondary[100]};
  --color-secondary-200: ${COLORS.secondary[200]};
  --color-secondary-300: ${COLORS.secondary[300]};
  --color-secondary-400: ${COLORS.secondary[400]};
  --color-secondary-500: ${COLORS.secondary[500]};
  --color-secondary-600: ${COLORS.secondary[600]};
  --color-secondary-700: ${COLORS.secondary[700]};
  --color-secondary-800: ${COLORS.secondary[800]};
  --color-secondary-900: ${COLORS.secondary[900]};

  --color-success-50: ${COLORS.success[50]};
  --color-success-100: ${COLORS.success[100]};
  --color-success-200: ${COLORS.success[200]};
  --color-success-300: ${COLORS.success[300]};
  --color-success-400: ${COLORS.success[400]};
  --color-success-500: ${COLORS.success[500]};
  --color-success-600: ${COLORS.success[600]};
  --color-success-700: ${COLORS.success[700]};
  --color-success-800: ${COLORS.success[800]};
  --color-success-900: ${COLORS.success[900]};

  --color-error-50: ${COLORS.error[50]};
  --color-error-100: ${COLORS.error[100]};
  --color-error-200: ${COLORS.error[200]};
  --color-error-300: ${COLORS.error[300]};
  --color-error-400: ${COLORS.error[400]};
  --color-error-500: ${COLORS.error[500]};
  --color-error-600: ${COLORS.error[600]};
  --color-error-700: ${COLORS.error[700]};
  --color-error-800: ${COLORS.error[800]};
  --color-error-900: ${COLORS.error[900]};

  --color-warning-50: ${COLORS.warning[50]};
  --color-warning-100: ${COLORS.warning[100]};
  --color-warning-200: ${COLORS.warning[200]};
  --color-warning-300: ${COLORS.warning[300]};
  --color-warning-400: ${COLORS.warning[400]};
  --color-warning-500: ${COLORS.warning[500]};
  --color-warning-600: ${COLORS.warning[600]};
  --color-warning-700: ${COLORS.warning[700]};
  --color-warning-800: ${COLORS.warning[800]};
  --color-warning-900: ${COLORS.warning[900]};

  --color-info-50: ${COLORS.info[50]};
  --color-info-100: ${COLORS.info[100]};
  --color-info-200: ${COLORS.info[200]};
  --color-info-300: ${COLORS.info[300]};
  --color-info-400: ${COLORS.info[400]};
  --color-info-500: ${COLORS.info[500]};
  --color-info-600: ${COLORS.info[600]};
  --color-info-700: ${COLORS.info[700]};
  --color-info-800: ${COLORS.info[800]};
  --color-info-900: ${COLORS.info[900]};

  --color-neutral-50: ${COLORS.neutral[50]};
  --color-neutral-100: ${COLORS.neutral[100]};
  --color-neutral-200: ${COLORS.neutral[200]};
  --color-neutral-300: ${COLORS.neutral[300]};
  --color-neutral-400: ${COLORS.neutral[400]};
  --color-neutral-500: ${COLORS.neutral[500]};
  --color-neutral-600: ${COLORS.neutral[600]};
  --color-neutral-700: ${COLORS.neutral[700]};
  --color-neutral-800: ${COLORS.neutral[800]};
  --color-neutral-900: ${COLORS.neutral[900]};

  --color-surface-primary: ${COLORS.surface.primary};
  --color-surface-secondary: ${COLORS.surface.secondary};
  --color-surface-tertiary: ${COLORS.surface.tertiary};
  --color-surface-quaternary: ${COLORS.surface.tertiary};
  --color-surface-inverse: ${COLORS.surface.inverse};
  --color-surface-muted: ${COLORS.surface.muted};

  --color-text-primary: ${COLORS.text.primary};
  --color-text-secondary: ${COLORS.text.secondary};
  --color-text-tertiary: ${COLORS.text.tertiary};
  --color-text-quaternary: ${COLORS.text.quaternary};
  --color-text-inverse: ${COLORS.text.inverse};

  --color-border-default: ${COLORS.border.default};
  --color-border-focus: ${COLORS.border.focus};
  --color-border-disabled: ${COLORS.border.disabled};

  --color-bg-primary: ${COLORS.bg.primary};
  --color-bg-secondary: ${COLORS.bg.secondary};
  --color-bg-tertiary: ${COLORS.bg.tertiary};
  --color-bg-card: ${COLORS.bg.card};
  --color-bg-muted: ${COLORS.bg.muted};

  --color-radius-none: ${COLORS.radius.none};
  --color-radius-sm: ${COLORS.radius.sm};
  --color-radius-md: ${COLORS.radius.md};
  --color-radius-lg: ${COLORS.radius.lg};
  --color-radius-full: ${COLORS.radius.full};

  --color-shadow-sm: ${COLORS.shadow.sm};
  --color-shadow-md: ${COLORS.shadow.md};
  --color-shadow-lg: ${COLORS.shadow.lg};
  --color-shadow-xl: ${COLORS.shadow.xl};
  --color-shadow-inner: ${COLORS.shadow.inner};

  --color-opacity-25: ${COLORS.opacity[25]};
  --color-opacity-50: ${COLORS.opacity[50]};
  --color-opacity-75: ${COLORS.opacity[75]};
}

@media (prefers-color-scheme: dark) {
  :root {
    --color-primary-50: ${COLORS.primary[50]};
    --color-primary-100: ${COLORS.primary[100]};
    --color-primary-200: ${COLORS.primary[200]};
    --color-primary-300: ${COLORS.primary[300]};
    --color-primary-400: ${COLORS.primary[400]};
    --color-primary-500: ${COLORS.primary[500]};
    --color-primary-600: ${COLORS.primary[600]};
    --color-primary-700: ${COLORS.primary[700]};
    --color-primary-800: ${COLORS.primary[800]};
    --color-primary-900: ${COLORS.primary[900]};
    --color-primary-950: ${COLORS.primary[950]};

    --color-secondary-50: ${COLORS.secondary[50]};
    --color-secondary-100: ${COLORS.secondary[100]};
    --color-secondary-100: ${COLORS.secondary[100]};
    --color-secondary-200: ${COLORS.secondary[200]};
    --color-secondary-300: ${COLORS.secondary[300]};
    --color-secondary-400: ${COLORS.secondary[400]};
    --color-secondary-500: ${COLORS.secondary[500]};
    --color-secondary-600: ${COLORS.secondary[600]};
    --color-secondary-700: ${COLORS.secondary[700]};
    --color-secondary-800: ${COLORS.secondary[800]};
    --color-secondary-900: ${COLORS.secondary[900]};

    --color-success-50: ${COLORS.success[50]};
    --color-success-100: ${COLORS.success[100]};
    --color-success-200: ${COLORS.success[200]};
    --color-success-300: ${COLORS.success[300]};
    --color-success-400: ${COLORS.success[400]};
    --color-success-500: ${COLORS.success[500]};
    --color-success-600: ${COLORS.success[600]};
    --color-success-700: ${COLORS.success[700]};
    --color-success-800: ${COLORS.success[800]};
    --color-success-900: ${COLORS.success[900]};

    --color-error-50: ${COLORS.error[50]};
    --color-error-100: ${COLORS.error[100]};
    --color-error-200: ${COLORS.error[200]};
    --color-error-300: ${COLORS.error[300]};
    --color-error-400: ${COLORS.error[400]};
    --color-error-500: ${COLORS.error[500]};
    --color-error-600: ${COLORS.error[600]};
    --color-error-700: ${COLORS.error[700]};
    --color-error-800: ${COLORS.error[800]};
    --color-error-900: ${COLORS.error[900]};

    --color-warning-50: ${COLORS.warning[50]};
    --color-warning-100: ${COLORS.warning[100]};
    --color-warning-200: ${COLORS.warning[200]};
    --color-warning-300: ${COLORS.warning[300]};
    --color-warning-400: ${COLORS.warning[400]};
    --color-warning-500: ${COLORS.warning[500]};
    --color-warning-600: ${COLORS.warning[600]};
    --color-warning-700: ${COLORS.warning[700]};
    --color-warning-800: ${COLORS.warning[800]};
    --color-warning-900: ${COLORS.warning[900]};

    --color-info-50: ${COLORS.info[50]};
    --color-info-100: ${COLORS.info[100]};
    --color-info-200: ${COLORS.info[200]};
    --color-info-300: ${COLORS.info[300]};
    --color-info-400: ${COLORS.info[400]};
    --color-info-500: ${COLORS.info[500]};
    --color-info-600: ${COLORS.info[600]};
    --color-info-700: ${COLORS.info[700]};
    --color-info-800: ${COLORS.info[800]};
    --color-info-900: ${COLORS.info[900]};

    --color-neutral-50: ${COLORS.neutral[50]};
    --color-neutral-100: ${COLORS.neutral[100]};
    --color-neutral-200: ${COLORS.neutral[200]};
    --color-neutral-300: ${COLORS.neutral[300]};
    --color-neutral-400: ${COLORS.neutral[400]};
    --color-neutral-500: ${COLORS.neutral[500]};
    --color-neutral-600: ${COLORS.neutral[600]};
    --color-neutral-700: ${COLORS.neutral[700]};
    --color-neutral-800: ${COLORS.neutral[800]};
    --color-neutral-900: ${COLORS.neutral[900]};

    --color-surface-primary: ${COLORS.surface.primary};
    --color-surface-secondary: ${COLORS.surface.secondary};
    --color-surface-tertiary: ${COLORS.surface.tertiary};
    --color-surface-quaternary: ${COLORS.surface.quaternary};
    --color-surface-inverse: ${COLORS.surface.inverse};
    --color-surface-muted: ${COLORS.surface.muted};

    --color-text-primary: ${COLORS.text.primary};
    --color-text-secondary: ${COLORS.text.secondary};
    --color-text-tertiary: ${COLORS.text.tertiary};
    --color-text-quaternary: ${COLORS.text.quaternary};
    --color-text-inverse: ${COLORS.text.inverse};

    --color-border-default: ${COLORS.border.default};
    --color-border-focus: ${COLORS.border.focus};
    --color-border-disabled: ${COLORS.border.disabled};

    --color-bg-primary: ${COLORS.bg.primary};
    --color-bg-secondary: ${COLORS.bg.secondary};
    --color-bg-tertiary: ${COLORS.bg.tertiary};
    --color-bg-card: ${COLORS.bg.card};
    --color-bg-muted: ${COLORS.bg.muted};

    --color-radius-none: ${COLORS.radius.none};
    --color-radius-sm: ${COLORS.radius.sm};
    --color-radius-md: ${COLORS.radius.md};
    --color-radius-lg: ${COLORS.radius.lg};
    --color-radius-full: ${COLORS.radius.full};

    --color-shadow-sm: ${COLORS.shadow.sm};
    --color-shadow-md: ${COLORS.shadow.md};
    --color-shadow-lg: ${COLORS.shadow.lg};
    --color-shadow-xl: ${COLORS.shadow.xl};
    --color-shadow-inner: ${COLORS.shadow.inner};

    --color-opacity-25: ${COLORS.opacity[25]};
    --color-opacity-50: ${COLORS.opacity[50]};
    --color-opacity-75: ${COLORS.opacity[75]};
  }
}