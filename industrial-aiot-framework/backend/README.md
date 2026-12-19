# AIoT backend

FastAPI + PostgreSQL + SQLAlchemy async. The backend provides JWT login, account administration,
the alert workflow, tank settings and foam trends, and a gateway to the CV service. Event history,
cameras, zones and evidence files remain in the CV service.

## Start with Docker

Backend source lives in `industrial-aiot-framework/backend`. Run Docker commands from the shared
workspace two levels above this folder, containing `compose.yaml` and `.env`:

```bash
docker compose up -d --build
```

The workspace `.env` must provide `POSTGRES_PASSWORD`, `JWT_SECRET_KEY` (at least 32 characters),
`ADMIN_EMAIL` and `ADMIN_PASSWORD` (10–128 characters). `.env.example` documents the variables.
For a new checkout, copy the example, fill those values, then start Compose. Do not commit `.env`.

- Web: http://localhost:3000 (Next.js dashboard, `frontend-v2`); the legacy frontend runs only with Vite on http://localhost:5173
- Backend/OpenAPI: http://localhost:8000/docs
- Health/readiness: `/healthz`, `/readyz`
- PostgreSQL is reachable only inside Compose, with a persistent named volume.

Startup runs `alembic upgrade head`. The first admin is seeded only when the users table is empty.
Changing `ADMIN_PASSWORD` later does not reset an existing account. Keep the same `.env` and DB volume
across restarts. PostgreSQL initialization variables do not reset the password of an existing DB volume.

## Accounts and sessions

Login uses email/password. There is no public signup or account deletion. Passwords are hashed with
Argon2 and never returned. Account emails are case-insensitive.

| Method | Path | Permission |
|---|---|---|
| POST | `/api/auth/login` | Public, JSON `{ "email": "...", "password": "..." }` |
| POST | `/api/auth/refresh` | Refresh cookie + CSRF header |
| GET | `/api/auth/me` | Authenticated |
| POST | `/api/auth/logout` | Authenticated + CSRF |
| POST | `/api/auth/change-password` | Authenticated + CSRF; `{ current_password, new_password }` |
| GET | `/api/auth/sessions` | Authenticated; own active sessions, `current` marks this one |
| DELETE | `/api/auth/sessions/{id}` | Authenticated + CSRF; revoke one of own sessions |
| POST | `/api/auth/sessions/revoke-others` | Authenticated + CSRF |
| GET | `/api/users?q=&role=&active=&limit=20&offset=0` | Admin; `q` searches name and email |
| POST | `/api/users` | Admin + CSRF; `{ display_name, email, password, role }` |
| PATCH | `/api/users/{id}` | Admin + CSRF; any of `{ display_name, role, is_active }` |
| POST | `/api/users/{id}/reset-password` | Admin + CSRF; `{ password }` |

Account rules:

- An administrator cannot change their own role or lock themselves.
- At least one active administrator must remain.
- Locking an account or resetting its password revokes all of that user's sessions.
- Changing your own password revokes your other sessions and keeps the current one.
- The login stores the browser's user agent so the session list can show the device.

Access JWT lasts 15 minutes. Refresh JWT is rotated and expires seven days after login; only a hash
is stored in `auth_sessions`. Logout revokes the session, invalidating its access and refresh tokens.
The database user/session status is checked for each protected request.

JWTs use HttpOnly cookies. The readable `aiot_csrf` cookie must also be sent as `X-CSRF-Token` for
every request that changes data. The frontends handle this and single-flight refresh automatically.
API responses do not expose the JWTs and the frontends do not use localStorage for them.

For HTTP localhost use `COOKIE_SECURE=false`. Set it to true when serving HTTPS. `ALLOWED_ORIGINS`
is a JSON array; extend it for a LAN hostname before using that hostname. Use the same hostname for
normal browsing and API calls so browser cookies remain consistent. Swagger can log in through the
login endpoint and use its cookies; mutations also need the CSRF header.

## Background worker

A worker task starts with the application (FastAPI lifespan) and calls the CV service:

| Every | Job |
|---|---|
| 3 s | Read new events from `/events/history` and store the alert-worthy ones in `alerts` |
| 3 s | Read `/health` and `/observations`; create missing `tanks` rows; store one `tank_readings` row per new analyzer result; check foam thresholds |
| 1 h | Delete readings older than 7 days |

Rules:

- Event types that become alerts: `overflow`, `foreign_object`, `water_colour_change` (only when the tank's
  `colour_alerts` is on), `source_offline` and `zone_intrusion`. Each alert keeps the CV `event_id` as its key.
- While an alert is open (`new` or `ack`), later events of the same camera, type, tank, zone (and, for
  `water_colour_change`, new colour) are merged into it: `repeat_count` and `last_occurred_at` are updated and the
  event id is kept in `alert_repeats`. The next event after it is resolved or marked as false opens a new alert.
- On first start the worker only imports the last hour of events, so an old event log does not flood the inbox.
- `source_recovered` resolves the open `source_offline` alert of the same camera.
- `foam_high` is created by the backend when the foam coverage stays at or above the tank's
  `foam_threshold_pct` for `foam_hold_s` seconds. A snapshot from `/snapshot/{id}.jpg` is stored with the
  alert (there is no clip). One alert is raised per excursion, and none while one is still open.
- Failures are recorded and the loop continues. `GET /api/system/status` shows the last sync times and error.

## Alerts, tanks and system status

| Method | Path | Permission |
|---|---|---|
| GET | `/api/alerts?status=open&source_id=&event_type=&event_ids=&limit=50&offset=0` | Authenticated |
| GET | `/api/alerts/{event_id}` | Authenticated; alert with its action timeline |
| GET | `/api/alerts/{event_id}/image` | Authenticated; stored `foam_high` snapshot |
| PATCH | `/api/alerts/{event_id}` | Authenticated + CSRF; `{ status, note? }` |
| POST | `/api/alerts/{event_id}/notes` | Authenticated + CSRF; `{ note }` |
| GET | `/api/tanks` | Authenticated |
| GET | `/api/tanks/series?range=1h\|6h\|24h&source_id=` | Authenticated; average foam per 5 s / 1 min / 5 min |
| PUT | `/api/tanks/{source_id}` | Admin + CSRF; name, area, foam threshold and hold time, `colour_alerts` |
| GET | `/api/system/status` | Authenticated; backend, database, CV service and worker state |

Alert statuses are `new`, `ack` (in progress), `resolved` and `false_alarm`. The `status` filter also
accepts `open` (new + ack) and `all`; the response includes counts per status. Moving an alert to `ack`
assigns it to the current user; moving it back to `new` reopens it and clears the assignee. Every change
and note is stored in `alert_actions`. `event_ids` (comma-separated) returns the status of a page of CV
events, which the history table uses; merged events are listed in `repeat_event_ids` of their alert.

Tables added by migration `0002_monitoring`: `tanks`, `tank_readings`, `alerts`, `alert_actions`,
plus `auth_sessions.user_agent`. Migration `0003_alert_repeats` adds `alert_repeats`, `alerts.repeat_count`
and `alerts.last_occurred_at`.

## CV gateway

Authenticated GET requests to the existing monitoring/history/snapshot/evidence routes are forwarded
to `CV_API_URL`. Other paths/methods are not forwarded. User cookies and credentials are not sent to CV.
Media responses stream through the gateway and retain range/download headers. A database connection
is not held open while streaming a clip. CV outages return 503 and do not prevent login/readiness.

Database errors return 503 without being interpreted as logout. Unauthorized requests return 401;
operator access to administration returns 403; duplicate email returns 409.

For local Python development, install `requirements.txt`, configure the environment and provide a
reachable PostgreSQL instance, then run `alembic upgrade head` and `uvicorn app.main:app --reload`.
The standard Compose setup deliberately does not publish PostgreSQL on the host.

## Tests

The tests need a PostgreSQL server and use their own database, `aiot_test` (never `POSTGRES_DB`):

```bash
docker run -d --name aiot-test-db -p 127.0.0.1:55432:5432 -e POSTGRES_USER=aiot -e POSTGRES_PASSWORD=test -e POSTGRES_DB=aiot_test postgres:17-alpine
pip install -r requirements-dev.txt
TEST_POSTGRES_PORT=55432 python -m pytest
```
