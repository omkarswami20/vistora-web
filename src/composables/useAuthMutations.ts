import { useMutation } from '@tanstack/vue-query';
import { useRouter } from 'vue-router';
import api from '../api/client';
import { useAuthStore } from '../stores/auth.store';
import { API_ENDPOINTS } from '../constants/api.constants';
import { AUTH_KEYS } from '../constants/queryKeys';
import type {
  RegisterPayload,
  OtpRequestPayload,
  OtpVerifyPayload,
  OtpVerifyResponse,
  MpinPayload,
  AuthSuccessResponse,
} from '../types/auth.types';

export function useAuthMutations() {
  const router = useRouter();
  const authStore = useAuthStore();

  function redirectByRole(role?: string) {
    if (role === 'ADMIN') {
      router.push('/admin');
    } else if (role === 'HOST') {
      router.push('/host');
    } else {
      router.push('/dashboard');
    }
  }

  // 1. Register Mutation
  const registerMutation = useMutation({
    mutationKey: [...AUTH_KEYS.all, 'register'],
    mutationFn: async (payload: RegisterPayload) => {
      const { data } = await api.post(API_ENDPOINTS.AUTH.REGISTER, {
        name: payload?.name ?? '',
        email: payload?.email ?? '',
        mobile: payload?.mobile ?? '',
        role: payload?.role ?? 'GUEST',
      });
      return data;
    },
    onSuccess: (_, variables) => {
      authStore.pendingMobile = variables?.mobile ?? '';
      router.push('/login');
    },
  });

  // 2. Request OTP Mutation
  const requestOtpMutation = useMutation({
    mutationKey: [...AUTH_KEYS.all, 'otp-request'],
    mutationFn: async (payload: OtpRequestPayload) => {
      const { data } = await api.post(API_ENDPOINTS.AUTH.OTP_REQUEST, {
        mobile: payload?.mobile ?? '',
      });
      return data;
    },
  });

  // 3. Verify OTP Mutation
  const verifyOtpMutation = useMutation({
    mutationKey: [...AUTH_KEYS.all, 'otp-verify'],
    mutationFn: async (payload: OtpVerifyPayload): Promise<OtpVerifyResponse> => {
      const { data } = await api.post(API_ENDPOINTS.AUTH.OTP_VERIFY, {
        mobile: payload?.mobile ?? '',
        otp: payload?.otp ?? '',
      });
      return data;
    },
    onSuccess: (data, variables) => {
      // Admin bypasses MPIN directly to /admin
      if (data?.role === 'ADMIN' && data?.user && data?.accessToken && data?.refreshToken) {
        authStore.setSession(data.user, data.accessToken, data.refreshToken);
        redirectByRole('ADMIN');
        return;
      }

      // Guest / Host navigation
      if (data?.otpTicket) {
        authStore.setPendingOtp(variables?.mobile ?? '', data.otpTicket);
        if (data?.status === 'SET_MPIN_REQUIRED') {
          router.push('/set-mpin');
        } else {
          router.push('/enter-mpin');
        }
      }
    },
  });

  // 4. Set First-time MPIN Mutation
  const setMpinMutation = useMutation({
    mutationKey: [...AUTH_KEYS.all, 'mpin-set'],
    mutationFn: async (payload: MpinPayload): Promise<AuthSuccessResponse> => {
      const { data } = await api.post(API_ENDPOINTS.AUTH.MPIN_SET, {
        mobile: payload?.mobile ?? '',
        otpTicket: payload?.otpTicket ?? '',
        mpin: payload?.mpin ?? '',
      });
      return data;
    },
    onSuccess: (data) => {
      if (data?.user && data?.accessToken && data?.refreshToken) {
        authStore.setSession(data.user, data.accessToken, data.refreshToken);
        redirectByRole(data.user.role);
      }
    },
  });

  // 5. Verify MPIN Mutation
  const verifyMpinMutation = useMutation({
    mutationKey: [...AUTH_KEYS.all, 'mpin-verify'],
    mutationFn: async (payload: MpinPayload): Promise<AuthSuccessResponse> => {
      const { data } = await api.post(API_ENDPOINTS.AUTH.MPIN_VERIFY, {
        mobile: payload?.mobile ?? '',
        otpTicket: payload?.otpTicket ?? '',
        mpin: payload?.mpin ?? '',
      });
      return data;
    },
    onSuccess: (data) => {
      if (data?.user && data?.accessToken && data?.refreshToken) {
        authStore.setSession(data.user, data.accessToken, data.refreshToken);
        redirectByRole(data.user.role);
      }
    },
  });

  // 6. MPIN Tab-Unlock Mutation
  const unlockMpinMutation = useMutation({
    mutationKey: [...AUTH_KEYS.all, 'mpin-unlock'],
    mutationFn: async (mpin: string) => {
      const { data } = await api.post(API_ENDPOINTS.AUTH.MPIN_UNLOCK, {
        mpin: mpin ?? '',
      });
      return data;
    },
    onSuccess: () => {
      authStore.unlockTab();
    },
  });

  // 7. Logout Mutation
  const logoutMutation = useMutation({
    mutationKey: [...AUTH_KEYS.all, 'logout'],
    mutationFn: async () => {
      const refreshToken = authStore.refreshToken ?? '';
      await api.post(API_ENDPOINTS.AUTH.LOGOUT, { refreshToken });
    },
    onSettled: () => {
      authStore.clearSession();
      router.push('/login');
    },
  });

  return {
    registerMutation,
    requestOtpMutation,
    verifyOtpMutation,
    setMpinMutation,
    verifyMpinMutation,
    unlockMpinMutation,
    logoutMutation,
  };
}
