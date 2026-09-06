/**
 * Vistora Modern Design System Theme
 * Centralized design tokens for colors, gradients, elevations, and geometry.
 */

export const THEME_COLORS = {
  // Brand Colors (Electric Indigo & Royal Violet)
  primary: '#4f46e5',
  primaryHover: '#4338ca',
  primaryLight: '#6366f1',
  primaryDark: '#3730a3',
  primaryGlow: 'rgba(79, 70, 229, 0.25)',
  secondary: '#64748b',
  secondaryHover: '#475569',
  accent: '#8b5cf6',
  accentLight: '#a78bfa',

  // Surfaces & Canvas
  background: '#f8fafc',
  surface: '#ffffff',
  surfaceSubtle: '#f1f5f9',
  surfaceHover: '#f8fafc',

  // Typography & Neutrals (Deep Slate)
  textPrimary: '#0f172a',
  textSecondary: '#475569',
  textMuted: '#94a3b8',

  // Borders
  border: '#e2e8f0',
  borderLight: '#f1f5f9',
  borderFocus: '#818cf8',

  // Status & Feedback Colors
  success: '#10b981',
  successBg: '#ecfdf5',
  error: '#f43f5e',
  errorBg: '#fff1f2',
  warning: '#f59e0b',
  warningBg: '#fffbeb',
  info: '#0ea5e9',
  infoBg: '#f0f9ff',
} as const;

export const THEME_GRADIENTS = {
  primary: 'linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)',
  primaryHover: 'linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)',
  brandLogo: 'linear-gradient(135deg, #4f46e5 0%, #8b5cf6 100%)',
  danger: 'linear-gradient(135deg, #e11d48 0%, #f43f5e 100%)',
  ambientMesh: 'radial-gradient(at 0% 0%, rgba(79, 70, 229, 0.05) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(139, 92, 246, 0.05) 0px, transparent 50%)',
} as const;

export const THEME_RADIUS = {
  xs: '6px',
  sm: '10px',
  md: '14px',
  lg: '18px',
  xl: '24px',
  full: '9999px',
} as const;

export const THEME_SHADOWS = {
  xs: '0 1px 2px 0 rgba(15, 23, 42, 0.05)',
  sm: '0 2px 4px 0 rgba(15, 23, 42, 0.04), 0 1px 2px 0 rgba(15, 23, 42, 0.02)',
  card: '0 4px 6px -1px rgba(15, 23, 42, 0.03), 0 20px 32px -4px rgba(15, 23, 42, 0.06)',
  cardHover: '0 10px 20px -3px rgba(15, 23, 42, 0.05), 0 24px 44px -6px rgba(15, 23, 42, 0.09)',
  modal: '0 25px 50px -12px rgba(15, 23, 42, 0.2)',
  primaryButton: '0 4px 14px 0 rgba(79, 70, 229, 0.32)',
} as const;

export default THEME_COLORS;
