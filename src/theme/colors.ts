/**
 * TealWork Application Color Theme Palette
 * Configured using the exact design system palette from the reference theme specification:
 * - White: #FFFFFF
 * - Very Light Grey: #F8F9FA
 * - Light Mint: #E0F7F7
 * - Cool Teal: #00BCD4
 * - Deep Cool Teal: #0097A7
 * - Teal Accent: #009688
 */

export const imageThemePalette = {
  white: '#FFFFFF',
  veryLightGrey: '#F8F9FA',
  lightMint: '#E0F7F7',
  coolTeal: '#00BCD4',
  deepCoolTeal: '#0097A7',
  tealAccent: '#009688',
} as const;

export const colors = {
  // Primary Teal Palette derived from Image Swatches
  primary: {
    50: '#E0F7F7',   // Light Mint
    100: '#b2ebf2',
    200: '#80deea',
    300: '#4dd0e1',
    400: '#00BCD4',  // Cool Teal
    500: '#00ACC1',
    600: '#0097A7',  // Deep Cool Teal
    700: '#009688',  // Teal Accent
    800: '#00796B',
    900: '#004D40',
    950: '#00251a',
  },

  // Slate & Neutral Palette derived from Image Swatches
  slate: {
    50: '#F8F9FA',   // Very Light Grey
    100: '#f1f5f9',
    200: '#e2e8f0',
    300: '#cbd5e1',
    400: '#94a3b8',
    500: '#64748b',
    600: '#475569',
    700: '#334155',
    800: '#1e293b',
    900: '#0f172a',
    950: '#020617',
  },

  // Success / Emerald Palette
  emerald: {
    50: '#E0F7F7',
    100: '#b2f2e5',
    200: '#80e5d1',
    500: '#009688',
    600: '#00796B',
    700: '#004D40',
  },

  // Status & Priority Indicator Colors
  priority: {
    urgent: {
      bg: '#fef2f2',
      text: '#991b1b',
      border: '#fecaca',
      accent: '#ef4444',
    },
    high: {
      bg: '#fff7ed',
      text: '#9a3412',
      border: '#fed7aa',
      accent: '#f97316',
    },
    medium: {
      bg: '#E0F7F7',
      text: '#00796B',
      border: '#80deea',
      accent: '#00BCD4',
    },
    low: {
      bg: '#F8F9FA',
      text: '#475569',
      border: '#e2e8f0',
      accent: '#64748b',
    },
  },

  taskStatus: {
    backlog: {
      bg: '#F8F9FA',
      text: '#475569',
      border: '#e2e8f0',
    },
    todo: {
      bg: '#f0f9ff',
      text: '#00796B',
      border: '#b2ebf2',
    },
    in_progress: {
      bg: '#E0F7F7',
      text: '#0097A7',
      border: '#80deea',
    },
    review: {
      bg: '#faf5ff',
      text: '#6b21a8',
      border: '#e9d5ff',
    },
    done: {
      bg: '#e6f8f5',
      text: '#00796B',
      border: '#80deea',
    },
  },

  // Functional & Surface Tokens matching image colors
  surface: {
    canvas: '#F8F9FA',      // Very Light Grey canvas
    card: '#FFFFFF',        // Pure White card
    subtle: '#E0F7F7',      // Light Mint subtle container
    border: '#b2ebf2',
    borderDark: '#0097A7',  // Deep Cool Teal
    focusRing: '#00BCD4',   // Cool Teal
  },
} as const;

export type ColorsTheme = typeof colors;

