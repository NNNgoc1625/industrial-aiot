# AquaGuard dashboard (frontend-v2)

Web dashboard for the wastewater tank monitoring system. The UI is in Vietnamese.

Stack: Next.js 16 (App Router), React 19, TypeScript, TanStack Query, TanStack Table v8, axios,
Tailwind CSS v4, react-aria-components and lucide-react.

## Run

With Docker, from the project root (the `frontend` service in `compose.yaml`):

```bash
docker compose up -d --build frontend   # http://localhost:3000
```

For development, start the backend with Compose, stop the `frontend` container (same port), then:

```bash
npm ci
npm run dev        # http://localhost:3000, hot reload
npm run typecheck  # tsc --noEmit
npm run build      # production build (standalone output)
```

The browser only talks to this Next.js server. `next.config.ts` rewrites `/api/*` to the backend, so the
auth cookies stay first-party. The backend address is `BACKEND_URL` (default `http://127.0.0.1:8000`).
Rewrites are resolved at build time: the Docker image is built with `BACKEND_URL=http://backend:8000`,
so changing the address means rebuilding the image.

## Pages

| Route | Content |
|---|---|
| `/login` | Sign in; returns to the page given in `?next=` |
| `/` | KPIs, tank cards with live snapshot and readings, open alerts, foam trend per tank |
| `/tanks/[sourceId]` | Snapshot, foam chart 1/6/24 h, tank events, readings, thresholds (admin edits), zones, camera metrics |
| `/alerts` | Alert inbox: status tabs, tank/type filters, detail with evidence, timeline and actions (`?id=` selects one) |
| `/events` | Event history: filters, time presets, paging, CSV/JSON export, detail dialog |
| `/system` | Backend, database and CV status; per-camera performance; event counts since the CV service started |
| `/users` | Admin only: search and filter accounts, create, change role, reset password, lock/unlock |
| `/profile` | Account info, sign out, change password, sign-in sessions |

Everything under `src/app/(dashboard)` waits for `/api/auth/me` and redirects to `/login` when signed out.

## Code structure

```text
src/
├── app/                  # Routes, root layout, providers, global CSS (Tailwind theme)
├── components/           # Atomic design
│   ├── atoms/            # Button, Badge, Card, Avatar, Picture, Spinner, …
│   ├── molecules/        # Select, TextField, Modal, Tabs, Segmented, Pagination, KpiCard, AlertListItem, …
│   ├── organisms/        # Grouped by feature: layout, tanks, alerts, events, system, users, profile, auth
│   └── templates/        # AppShell, AuthLayout, TwoColumn, FullScreenState
└── lib/
    ├── api/              # axios client (CSRF header, single-flight refresh), endpoints, types, media URLs
    ├── hooks/            # TanStack Query hooks and small React hooks
    └── domain/           # Labels, colours and rules shared by components (event types, alert statuses, tank state)
```

Conventions:

- Pages compose organisms; an organism holds the data fetching and state of one feature.
- A component used in more than one place goes into `molecules` or `organisms`, never copied into a page.
- Every control (input, select, button) is 38 px high so filter rows line up.
- `cn()` is plain `clsx`. Do not override a class with a conflicting one; add a prop (`look`, `size`, `variant`) instead.
- Polling: health and observations every 3 s, alerts every 5 s, metrics every 10 s, snapshots reloaded every 3 s.
- Analyzer values that are not ready (`calibrating`, `learning`, `no_water`, `error`) are shown as text, never as 0.

Colours (`brand` teal, `ink` dark) and fonts (Be Vietnam Pro, JetBrains Mono) are defined in
`src/app/globals.css` with Tailwind's `@theme`.
