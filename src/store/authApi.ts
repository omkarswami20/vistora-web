import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import type {
  BaseQueryApi,
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import type { RootState } from './index';
import { setAccessToken, syncFromStorage, clearCredentials } from './authSlice';
import { withSessionLock } from './sessionLock';
import type {
  AuthSuccessResponse,
  OtpVerifyResponse,
  RegisterPayload,
  User,
} from '../types/auth.types';

const BASE_URL = import.meta.env.VITE_API_URL || '/api';
// Long enough for a sleeping free-tier server to wake up; a hung request must not hold the lock.
const SESSION_TIMEOUT_MS = 90_000;
// These are how a session starts or ends, so they never trigger a refresh.
const NO_REFRESH = /^\/auth\/(login-options|register|refresh|logout|otp\/|mpin\/(set|verify))/;

const rawBaseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  // The refresh token is an HttpOnly cookie; this lets the browser send it if the API is on
  // another origin.
  credentials: 'include',
  prepareHeaders: (headers, { getState }) => {
    const token = (getState() as RootState).auth.accessToken;
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return headers;
  },
});

const authState = (api: BaseQueryApi) => (api.getState() as RootState).auth;

// Gets a new access token using the cookie: after a page load (staleToken is null) or when the
// current one has expired. Callers queue on the lock, so only the first one actually refreshes.
const refreshSession = (api: BaseQueryApi, extraOptions: object, staleToken: string | null) =>
  withSessionLock(async () => {
    // Another tab may have logged out, or switched accounts, while we waited.
    api.dispatch(syncFromStorage());
    const { user, accessToken } = authState(api);
    if (!user || (accessToken && accessToken !== staleToken)) return;

    const result = await rawBaseQuery(
      { url: '/auth/refresh', method: 'POST', timeout: SESSION_TIMEOUT_MS },
      api,
      extraOptions
    );

    if (result.data) {
      api.dispatch(setAccessToken((result.data as { accessToken: string }).accessToken));
    } else if ([400, 401, 403].includes(result.error?.status as number)) {
      // The session is over. A network error or a 5xx is not: keep the user and try again later.
      api.dispatch(clearCredentials());
      window.location.href = '/login';
    }
  });

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions
) => {
  const url = typeof args === 'string' ? args : args.url;

  if (url === '/auth/logout') {
    // Under the lock, so a refresh cannot slip in between and leave a live cookie behind.
    return withSessionLock(async () => {
      const result = await rawBaseQuery(args, api, extraOptions);
      api.dispatch(clearCredentials());
      return result;
    });
  }
  if (NO_REFRESH.test(url)) return rawBaseQuery(args, api, extraOptions);

  const { user, accessToken } = authState(api);
  // The access token lives in memory, so after a reload there is a user but no token yet.
  if (user && !accessToken) await refreshSession(api, extraOptions, null);

  const tokenUsed = authState(api).accessToken;
  let result = await rawBaseQuery(args, api, extraOptions);

  // Only a logged-in request can be fixed by refreshing.
  if (tokenUsed && result.error?.status === 401) {
    await refreshSession(api, extraOptions, tokenUsed);
    const latest = authState(api).accessToken;
    if (latest && latest !== tokenUsed) result = await rawBaseQuery(args, api, extraOptions);
  }

  return result;
};

export const authApi = createApi({
  reducerPath: 'authApi',
  baseQuery: baseQueryWithReauth,
  endpoints: (builder) => ({
    getLoginOptions: builder.query<{ demoMode: boolean; demoOtp?: string }, void>({
      query: () => '/auth/login-options',
    }),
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
    logout: builder.mutation<{ message: string; loggedOut: boolean }, void>({
      query: () => ({ url: '/auth/logout', method: 'POST', timeout: SESSION_TIMEOUT_MS }),
    }),
  }),
});

export const {
  useGetLoginOptionsQuery,
  useGetMeQuery,
  useRegisterMutation,
  useRequestOtpMutation,
  useVerifyOtpMutation,
  useSetMpinMutation,
  useVerifyMpinMutation,
  useUnlockMpinMutation,
  useLogoutMutation,
} = authApi;
