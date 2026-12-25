import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type { BaseQueryFn, FetchArgs, FetchBaseQueryError } from '@reduxjs/toolkit/query/react';
import { Mutex } from 'async-mutex';
import type { RootState } from './index';
import { setTokens, syncFromStorage, clearCredentials } from './authSlice';
import type {
  AuthSuccessResponse,
  OtpVerifyResponse,
  RegisterPayload,
  User,
} from '../types/auth.types';
const BASE_URL = import.meta.env.VITE_API_URL || '/api';
const mutex = new Mutex();

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

// Wraps fetchBaseQuery: on a 401 (except /auth/refresh itself), silently refreshes
// the tokens once, queues concurrent requests behind a mutex, and retries.
// Refresh tokens are single-use: the response contains a new refresh token that MUST be saved.
const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  await mutex.waitForUnlock();
  // Only a logged-in request can be fixed by refreshing. A 401 during login (for example an
  // expired OTP ticket) has to reach the form that sent it.
  const hadSession = Boolean((api.getState() as RootState).auth.accessToken);
  let result = await rawBaseQuery(args, api, extraOptions);

  const url = typeof args === 'string' ? args : args.url;

  if (hadSession && result.error?.status === 401 && !url.includes('/auth/refresh')) {
    if (!mutex.isLocked()) {
      const release = await mutex.acquire();
      try {
        // Another tab may have refreshed (or logged out) while this request was in flight.
        // Pick up its tokens first: if they are newer, just retry, don't spend a refresh token.
        const tokenUsed = (api.getState() as RootState).auth.accessToken;
        api.dispatch(syncFromStorage());
        const latest = (api.getState() as RootState).auth;
        if (latest.accessToken && latest.accessToken !== tokenUsed) {
          return await rawBaseQuery(args, api, extraOptions);
        }

        const refreshToken = latest.refreshToken;
        if (!refreshToken) {
          api.dispatch(clearCredentials());
          window.location.href = '/login';
          return result;
        }

        const refreshResult = await rawBaseQuery(
          { url: '/auth/refresh', method: 'POST', body: { refreshToken } },
          api,
          extraOptions
        );

        if (refreshResult.data) {
          const { accessToken, refreshToken: newRefreshToken } = refreshResult.data as {
            accessToken: string;
            refreshToken: string;
          };
          api.dispatch(setTokens({ accessToken, refreshToken: newRefreshToken }));
          result = await rawBaseQuery(args, api, extraOptions);
        } else {
          api.dispatch(clearCredentials());
          window.location.href = '/login';
        }
      } finally {
        release();
      }
    } else {
      await mutex.waitForUnlock();
      result = await rawBaseQuery(args, api, extraOptions);
    }
  }

  return result;
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    getMe: builder.query<{ user: User }, number>({
      query: () => '/auth/me',
    }),
    register: builder.mutation<{ message: string; user: User }, RegisterPayload>({
      query: (body) => ({ url: '/auth/register', method: 'POST', body }),
    }),
    requestOtp: builder.mutation<{ message: string; otpSent: boolean; role: string }, { mobile: string }>({
      query: (body) => ({ url: '/auth/otp/request', method: 'POST', body }),
    }),
    verifyOtp: builder.mutation<OtpVerifyResponse, { mobile: string; otp: string }>({
      query: (body) => ({ url: '/auth/otp/verify', method: 'POST', body }),
    }),
    setMpin: builder.mutation<AuthSuccessResponse, { mobile: string; otpTicket: string; mpin: string }>({
      query: (body) => ({ url: '/auth/mpin/set', method: 'POST', body }),
    }),
    verifyMpin: builder.mutation<AuthSuccessResponse, { mobile: string; otpTicket: string; mpin: string }>({
      query: (body) => ({ url: '/auth/mpin/verify', method: 'POST', body }),
    }),
    unlockMpin: builder.mutation<{ message: string; unlocked: boolean }, { mpin: string }>({
      query: (body) => ({ url: '/auth/mpin/unlock', method: 'POST', body }),
    }),
    logout: builder.mutation<{ message: string; loggedOut: boolean }, { refreshToken: string }>({
      query: (body) => ({ url: '/auth/logout', method: 'POST', body }),
    }),
  }),
});

export const {
  useGetMeQuery,
  useRegisterMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useSetMpinMutation,
  useVerifyMpinMutation,
  useUnlockMpinMutation,
  useLogoutMutation,
} = authApi;
