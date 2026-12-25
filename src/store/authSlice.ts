import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../types/auth.types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  isLocked: boolean;
}

const readStoredUser = (): User | null => {
  const raw = localStorage.getItem('user');
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
};

// Earlier versions kept the tokens in localStorage. Remove what they left behind.
['accessToken', 'refreshToken'].forEach((key) => localStorage.removeItem(key));

// localStorage holds only the profile (so the app knows someone is signed in) and the lock flag.
// The access token is memory only; the refresh token is an HttpOnly cookie that scripts cannot read.
const initialState: AuthState = {
  user: readStoredUser(),
  accessToken: null,
  // Stored, so reloading the page cannot get past the lock screen.
  isLocked: localStorage.getItem('locked') === '1',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: User; accessToken: string }>) => {
      const { user, accessToken } = action.payload;
      state.user = user;
      state.accessToken = accessToken;
      state.isLocked = false;
      localStorage.removeItem('locked');
      localStorage.setItem('user', JSON.stringify(user));
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    // Another tab signed in, out or locked the screen. A token belonging to someone who is no
    // longer the signed-in user is dropped.
    syncFromStorage: (state) => {
      const user = readStoredUser();
      if (user?.id !== state.user?.id) state.accessToken = null;
      state.user = user;
      state.isLocked = Boolean(state.user) && localStorage.getItem('locked') === '1';
    },
    lockSession: (state) => {
      state.isLocked = true;
      localStorage.setItem('locked', '1');
    },
    unlockSession: (state) => {
      state.isLocked = false;
      localStorage.removeItem('locked');
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.isLocked = false;
      ['user', 'locked'].forEach((key) => localStorage.removeItem(key));
    },
  },
});

export const {
  setCredentials,
  setAccessToken,
  syncFromStorage,
  lockSession,
  unlockSession,
  clearCredentials,
} = authSlice.actions;
export default authSlice.reducer;
