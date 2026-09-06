import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { User, Role } from '../types/auth.types';

export const useAuthStore = defineStore('auth', () => {
  function getStoredUser(): User | null {
    const storedUser = localStorage.getItem('user');
    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as User;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  // State
  const user = ref<User | null>(getStoredUser());
  const accessToken = ref<string | null>(localStorage.getItem('accessToken'));
  const refreshToken = ref<string | null>(localStorage.getItem('refreshToken'));

  // Intermediate state for OTP -> MPIN flow
  const pendingMobile = ref<string>('');
  const pendingOtpTicket = ref<string>('');

  // Soft tab-lock state (in memory only, never saved to localStorage)
  const isLocked = ref<boolean>(false);

  // Getters
  const isAuthenticated = computed(() => !!accessToken.value && !!user.value);
  const userRole = computed<Role | undefined>(() => user.value?.role);

  // Actions
  function setSession(newUser: User, newAccess: string, newRefresh: string) {
    user.value = newUser;
    accessToken.value = newAccess;
    refreshToken.value = newRefresh;
    isLocked.value = false;

    localStorage.setItem('user', JSON.stringify(newUser));
    localStorage.setItem('accessToken', newAccess);
    localStorage.setItem('refreshToken', newRefresh);

    // Clear temporary pending ticket
    pendingMobile.value = '';
    pendingOtpTicket.value = '';
  }

  function setPendingOtp(mobile: string, otpTicket: string) {
    pendingMobile.value = mobile;
    pendingOtpTicket.value = otpTicket;
  }

  function lockTab() {
    // Only lock authenticated Guests and Hosts (Admin has no MPIN)
    if (isAuthenticated.value && userRole.value !== 'ADMIN') {
      isLocked.value = true;
    }
  }

  function unlockTab() {
    isLocked.value = false;
  }

  function clearSession() {
    user.value = null;
    accessToken.value = null;
    refreshToken.value = null;
    pendingMobile.value = '';
    pendingOtpTicket.value = '';
    isLocked.value = false;

    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  return {
    user,
    accessToken,
    refreshToken,
    pendingMobile,
    pendingOtpTicket,
    isLocked,
    isAuthenticated,
    userRole,
    setSession,
    setPendingOtp,
    lockTab,
    unlockTab,
    clearSession,
  };
});
