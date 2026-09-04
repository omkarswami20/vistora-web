export const AUTH_KEYS = {
  all: ['auth'] as const,
  session: () => [...AUTH_KEYS.all, 'session'] as const,
  profile: () => [...AUTH_KEYS.all, 'profile'] as const,
} as const;
