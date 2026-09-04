export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/auth/register',
    OTP_REQUEST: '/auth/otp/request',
    OTP_VERIFY: '/auth/otp/verify',
    MPIN_SET: '/auth/mpin/set',
    MPIN_VERIFY: '/auth/mpin/verify',
    MPIN_UNLOCK: '/auth/mpin/unlock',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
} as const;
