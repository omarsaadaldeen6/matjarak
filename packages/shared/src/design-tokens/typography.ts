/**
 * Typography Tokens for Matjarak
 * Arabic-optimized typography with proper line-height and letter-spacing
 */

export const typography = {
  fontFamily: {
    // Arabic font for Arabic locale, system fallback for English
    arabic: "'Cairo', 'Amiri', 'Traditional Arabic', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif",
    english: "'Cairo', 'DM Sans', 'Inter', 'Jameel Noori Naskh', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif",
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
  },
  fontSize: {
    xs: "0.75rem",     // 12px
    sm: "0.875rem",   // 14px
    md: "1rem",       // 16px
    lg: "1.125rem",   // 18px
    xl: "1.25rem",    // 20px
    "2xl": "1.5rem",  // 24px
    "3xl": "1.875rem",// 30px
    "4xl": "2.25rem", // 36px
    "5xl": "3rem",    // 48px
    "6xl": "3.75rem", // 60px
    "7xl": "4.5rem",  // 72px
    "8xl": "6rem",    // 96px
    "9xl": "8rem",    // 128px
  },
  fontWeight: {
    thin: 100,
    extralight: 200,
    light: 300,
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    extrabold: 800,
    black: 900,
  },
  lineHeight: {
    none: "1",
    tight: "1.25",
    snug: "1.375",
    normal: "1.5",
    relaxed: "1.625",
    loose: "2",
    body: "1.625",
    heading: "1.125",
  },
  letterSpacing: {
    tighter: "-0.05em",
    tight: "-0.025em",
    normal: "0em",
    wide: "0.025em",
    wider: "0.05em",
    widest: "0.1em",
  },
} as const;

export type TypographyFontFamily = keyof typeof typography.fontFamily;
export type TypographyFontSize = keyof typeof typography.fontSize;
export type TypographyFontWeight = keyof typeof typography.fontWeight;
export type TypographyLineHeight = keyof typeof typography.lineHeight;
export type TypographyLetterSpacing = keyof typeof typography.letterSpacing;

// Arabic typography utilities
export const arabicTypography = {
  // Arabic specific line heights for readability
  body: "1.5",
  heading: "1.2",
  paragraph: "1.6",
};

// Responsive typography breakpoints
export const typographyBreakpoints = {
  sm: "640px",
  md: "768px",
  lg: "1024px",
  xl: "1280px",
  "2xl": "1536px",
};