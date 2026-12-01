import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { User } from '../types/auth.types';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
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

const initialState: AuthState = {
  user: readStoredUser(),
  accessToken: localStorage.getItem('accessToken'),
  refreshToken: localStorage.getItem('refreshToken'),
  isLocked: false,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (
      state,
      action: PayloadAction<{ user: User; accessToken: string; refreshToken: string }>
    ) => {
      const { user, accessToken, refreshToken } = action.payload;
      state.user = user;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      state.isLocked = false;
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
    },
    // The backend rotates refresh tokens: every refresh returns a NEW refresh token and the old
    // one stops working. Both tokens must be stored, otherwise the next refresh would replay a
    // dead token (which the backend treats as theft and answers by revoking all sessions).
    setTokens: (state, action: PayloadAction<{ accessToken: string; refreshToken: string }>) => {
      const { accessToken, refreshToken } = action.payload;
      state.accessToken = accessToken;
      state.refreshToken = refreshToken;
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
    },
    // Another browser tab shares localStorage. When it refreshes the tokens or logs out, this
    // tab reloads its state from storage so it never keeps (and replays) a stale refresh token.
    syncFromStorage: (state) => {
      state.user = readStoredUser();
      state.accessToken = localStorage.getItem('accessToken');
      state.refreshToken = localStorage.getItem('refreshToken');
      if (!state.user) state.isLocked = false;
    },
    lockSession: (state) => {
      state.isLocked = true;
    },
    unlockSession: (state) => {
      state.isLocked = false;
    },
    clearCredentials: (state) => {
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isLocked = false;
      localStorage.clear();
    },
  },
});

export const {
  setCredentials,
  setTokens,
  syncFromStorage,
  lockSession,
  unlockSession,
  clearCredentials,
} = authSlice.actions;
export default authSlice.reducer;
