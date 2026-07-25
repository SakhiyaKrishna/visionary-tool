/**
 * TealWork Application Typography Theme
 * Modular font families, typographic scale, font weights, and semantic typography styles.
 */

export const fonts = {
  // Font Family Definitions
  families: {
    sans: ["'Plus Jakarta Sans'", "'Inter'", 'system-ui', '-apple-system', 'sans-serif'],
    display: ["'Plus Jakarta Sans'", "'Inter'", 'sans-serif'],
    mono: ["'JetBrains Mono'", "'Fira Code'", 'monospace'],
  },

  // Font Sizes with line heights
  sizes: {
    xs: { size: '0.75rem', lineHeight: '1rem' },         // 12px
    sm: { size: '0.875rem', lineHeight: '1.25rem' },      // 14px
    base: { size: '1rem', lineHeight: '1.5rem' },         // 16px
    lg: { size: '1.125rem', lineHeight: '1.75rem' },      // 18px
    xl: { size: '1.25rem', lineHeight: '1.75rem' },       // 20px
    '2xl': { size: '1.5rem', lineHeight: '2rem' },        // 24px
    '3xl': { size: '1.875rem', lineHeight: '2.25rem' },   // 30px
    '4xl': { size: '2.25rem', lineHeight: '2.5rem' },     // 36px
  },

  // Font Weights
  weights: {
    normal: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
    black: '900',
  },

  // Letter Spacing / Tracking
  tracking: {
    tighter: '-0.05em',
    tight: '-0.025em',
    normal: '0em',
    wide: '0.025em',
    wider: '0.05em',
    widest: '0.1em',
  },

  // Semantic Typography Style Presets
  presets: {
    brandHeader: 'font-sans font-black text-xl text-teal-600 tracking-tighter uppercase',
    sectionTitle: 'font-sans font-black text-lg text-teal-900 tracking-tight',
    cardTitle: 'font-sans font-bold text-sm text-slate-900 tracking-normal',
    bodyText: 'font-sans font-normal text-xs text-slate-600 leading-relaxed',
    badgeLabel: 'font-sans font-bold text-[10px] uppercase tracking-wider',
    monoCode: 'font-mono text-xs font-semibold tracking-tight',
  },
} as const;

export type FontsTheme = typeof fonts;
