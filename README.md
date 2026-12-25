# Vistora — Frontend

React + TypeScript + Vite + Tailwind v4 frontend implementing the OTP + MPIN auth flow from `frontendauth.md`, using **Redux Toolkit + RTK Query** for API integration and session state.

## Setup

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173` and expects the backend at `http://localhost:5000` (see `src/store/authApi.ts` to change).

## What's wired up

- `POST /auth/register` — `useRegisterMutation` in `src/pages/RegisterPage.tsx`
- `POST /auth/otp/request` + `POST /auth/otp/verify` — `useRequestOtpMutation` / `useVerifyOtpMutation` in `src/pages/LoginFlowPage.tsx`
- `POST /auth/mpin/set` / `POST /auth/mpin/verify` — same page, driven by the `status` field in the OTP-verify response
- `POST /auth/refresh` — `baseQueryWithReauth` in `src/store/authApi.ts`: on a 401 it acquires a mutex, refreshes once, replays the failed query, and queues any concurrent requests behind it. Refresh tokens are **single-use**: the response carries a new refresh token and both tokens are saved (`setTokens`). See "Backend contract" below.
- `POST /auth/mpin/unlock` — `src/components/auth/TabLockOverlay.tsx`, triggered by `src/hooks/useTabLock.ts` (Page Visibility API, admin exempt)
- `POST /auth/logout` — `useLogoutMutation`, called from `DashboardShell` and `TabLockOverlay`

## Screens

| Route | Who | RTK Query hooks |
|---|---|---|
| `/explore`, `/properties/:id` | anyone | `useGetPropertiesQuery`, `useGetPropertyQuery` |
| `/host` | HOST | `useGetMyPropertiesQuery` |
| `/host/new` | HOST | `useGetAmenitiesQuery`, `useGenerateDescriptionMutation`, `useCreatePropertyMutation` |
| `/host/properties/:id/edit` | HOST | `useGetPropertyQuery`, `useUpdatePropertyMutation` |
| `/host` (delete) | HOST | `useDeletePropertyMutation` |
| `/admin` | ADMIN | `useSetSuspensionMutation` |

All endpoints are injected into `authApi`, so they share the token header and silent refresh.
Creating a listing invalidates the `Properties` and `MyProperties` tags, so both lists refetch.
Logging out resets the API cache.

## Structure

```
src/
├── store/
│   ├── index.ts        configureStore (auth slice + authApi reducer)
│   ├── authSlice.ts     user / tokens / isLocked, synced to localStorage
│   ├── authApi.ts       RTK Query endpoints + baseQueryWithReauth (silent refresh)
│   └── hooks.ts          typed useAppDispatch / useAppSelector
├── hooks/                useTabLock
├── components/           AppLayout, ProtectedRoute, auth/, host/PropertyForm, property/ (card, photo)
├── pages/                Explore, PropertyDetail, Register, LoginFlow, HostDashboard, host/NewListing, Admin
├── utils/                API error text, price format
```

## Backend contract (Fastify API)

The backend (`O:\projects\VistoraServer`, Fastify 5) behaves like this, and the frontend depends on it:

- **Refresh tokens are single-use.** Every `/auth/refresh` returns a new `accessToken` **and** `refreshToken`; the old refresh token is dead. If a used token is sent again the backend assumes theft and revokes **all** of that user's sessions. That is why `setTokens` stores both tokens.
- **Several tabs share one `localStorage`.** A tab that keeps a stale refresh token would replay it and log everyone out. `syncFromStorage` (driven by the `storage` event in `src/store/index.ts`, and before every refresh) keeps all tabs on the newest tokens, and logging out in one tab logs out all of them.
- **Errors** are `{ message }` or, for validation, `{ message: 'Validation failed', errors: [{ field, message }] }`; the pages already show `errors[0].message ?? message`. Rate-limited auth calls return `429`.
- **CORS** only allows origins listed in the backend's `CLIENT_URL` (plus `http://localhost:5173` in development). In development the Vite proxy (`/api` -> `localhost:5000`) is used. For a deployed frontend, set `VITE_API_URL` at build time **and** add the frontend's origin to `CLIENT_URL` on the backend.
- After the backend upgrade, sessions created earlier are invalid. The first request fails to refresh and the app sends the user back to `/login` (expected, once).
- API docs: `http://localhost:5000/docs` (Swagger UI).

## Notes / assumptions

- Dev OTPs (`123456` for every role) aren't hardcoded in the UI — the OTP screen just tells you to check the backend terminal, matching the "DEV-ONLY" note in the PRD.
- Tokens are kept in `localStorage`, mirrored into the `auth` slice on load. If you'd rather move to httpOnly cookies later, that only touches `authSlice.ts` and `authApi.ts`.
- Search, booking, payments and a user list for admins are not built: the backend has no endpoints for them yet.
- Admin has no MPIN and no tab-lock, per the PRD's explicit call-out.
- The PRD (Section 18) actually specifies TanStack Query and explicitly drops RTK Query/Redux to avoid store boilerplate — this build uses RTK Query instead per direct request, so the README's stack note in the PRD is now out of date relative to this implementation. Worth a one-line mention if you're asked about it in an interview.
