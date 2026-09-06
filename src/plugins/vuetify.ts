import '@mdi/font/css/materialdesignicons.css';
import 'vuetify/styles';
import { createVuetify } from 'vuetify';
import { THEME_COLORS } from '../theme';

export const vuetify = createVuetify({
  theme: {
    defaultTheme: 'vistoraModern',
    themes: {
      vistoraModern: {
        dark: false,
        colors: {
          primary: THEME_COLORS.primary,
          'primary-darken-1': THEME_COLORS.primaryDark,
          secondary: THEME_COLORS.secondary,
          accent: THEME_COLORS.accent,
          background: THEME_COLORS.background,
          surface: THEME_COLORS.surface,
          'surface-variant': THEME_COLORS.surfaceSubtle,
          error: THEME_COLORS.error,
          success: THEME_COLORS.success,
          warning: THEME_COLORS.warning,
          info: THEME_COLORS.info,
          border: THEME_COLORS.border,
        },
      },
    },
  },
  defaults: {
    VBtn: {
      elevation: 0,
      rounded: 'lg',
      variant: 'flat',
      ripple: true,
    },
    VTextField: {
      variant: 'outlined',
      density: 'comfortable',
      color: 'primary',
      hideDetails: 'auto',
    },
    VCard: {
      elevation: 0,
      rounded: 'xl',
    },
    VAlert: {
      rounded: 'lg',
      variant: 'tonal',
    },
    VChip: {
      rounded: 'lg',
      size: 'small',
    },
  },
});

export default vuetify;
