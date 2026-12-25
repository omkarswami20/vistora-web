# Vistora — Frontend

React + TypeScript + Vite + Tailwind v4 frontend implementing the OTP + MPIN auth flow from `frontendauth.md`, using **Redux Toolkit + RTK Query** for API integration and session state.

## Setup

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173` and expects the backend at `http://localhost:5000` (see `src/store/authApi.ts` to change).

## Features

| Who | What they can do |
|---|---|
| Visitor | Search by place, dates, tourists, price and amenities; sort; page; save places; share; read reviews |
| User, travelling | Request a booking; My trips; trip page with countdown, pretend payment, arrival guide and chat; review after check-out |
| User, hosting | "Switch to hosting": totals, accept or decline, listings with photo upload, AI description, arrival guide, pause, delete; reply to reviews |
| Admin | Overview; search users, suspend or restore, reset MPIN; hide or restore listings; audit log |

One account both books and hosts; you cannot book your own place. Sign-in is OTP then MPIN (admins: OTP
only). The screen locks when the tab is hidden and stays locked after a reload.

## Screens

| Route | Who |
|---|---|
| `/explore`, `/properties/:id`, `/saved` | anyone |
| `/register`, `/login` | signed out |
| `/trips`, `/trips/:id` | user |
| `/owner`, `/owner/new`, `/owner/properties/:id/edit` | user |
| `/admin` | admin |

## Structure

- `src/pages/` one file per screen
- `src/components/` layout, `ui/` (icons, dialogs, badges), `property/`, `host/`, `auth/`
- `src/store/` auth slice and RTK Query endpoints (`authApi`, `propertyApi`, `bookingApi`, `adminApi`)
- `src/lib/` formatting and small hooks
- `src/index.css` colours, fonts and shared classes

## Backend

Needs the Fastify API (`VistoraServer`) with migrations up to `010` applied. `VITE_API_URL` points at
`<api>/api`; uploaded photos are loaded from the same host.

## Deploying

`vercel.json` serves the app and forwards `/api/*` to the API (replace `YOUR-API` first). Leave
`VITE_API_URL` unset there. All steps are in the API repository, `docs/deploy.md`.

## Notes / assumptions

- The OTP is not hardcoded in the UI. With `DEMO_MODE=true` on the API the login screen shows a demo
  notice with the code it sends; otherwise no code is shown (in development it is logged by the API).
- The access token is kept in memory only; the refresh token is an HttpOnly cookie set by the API.
  After a reload the first request gets a new access token from `/auth/refresh`. `localStorage` holds
  only the profile and the screen-lock flag.
- The cookie is `SameSite=Strict`: serve the app and `/api` from one site (the dev server proxies
  `/api`; a deployed host should rewrite it to the API).
- Search, booking, payments and a user list for admins are not built: the backend has no endpoints for them yet.
- Admin has no MPIN and no tab-lock, per the PRD's explicit call-out.
- The PRD (Section 18) actually specifies TanStack Query and explicitly drops RTK Query/Redux to avoid store boilerplate — this build uses RTK Query instead per direct request, so the README's stack note in the PRD is now out of date relative to this implementation. Worth a one-line mention if you're asked about it in an interview.
