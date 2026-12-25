import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import { authApi } from './authApi';
import { syncFromStorage } from './authSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    [authApi.reducerPath]: authApi.reducer,
  },
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(authApi.middleware),
});

// Tabs share localStorage. When another tab rotates the tokens or logs out, mirror that here
// (the `storage` event only fires in the OTHER tabs). Logging out in one tab logs out all.
window.addEventListener('storage', (event) => {
  if (event.key === null || ['user', 'accessToken', 'refreshToken', 'locked'].includes(event.key)) {
    store.dispatch(syncFromStorage());
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
