# Wastewater Tank Monitoring UI

Feature-based React + TypeScript frontend for monitoring foam coverage, foreign objects, and overflow during wastewater-tank cleaning. It uses the backend proxy for the `aiot-stream-cv` API and includes local-only event/sensor record validation. Uploaded files are processed in the browser and are not sent to a server.

## Run locally

The app requires the FastAPI authentication backend. From the shared workspace, configure `.env`
using `.env.example`, then start the services:

```bash
docker compose up -d --build
```

This legacy dashboard is no longer a Compose service: the `frontend` service on http://localhost:3000 is
the Next.js dashboard in `../frontend-v2`. Run this one with Vite as below (http://localhost:5173) and sign
in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from the workspace `.env`.
The admin can create accounts from **Accounts**. Operators can view monitoring/history and use local
data validation; account management is admin-only. Public signup is not enabled.

Leave backend, PostgreSQL and CV running, then in this folder:

```bash
npm ci
npm run dev
```

Vite proxies `/api` to http://127.0.0.1:8000. The default API base URL is `/api`, also used by the Docker
Nginx gateway. If changing `VITE_API_BASE_URL`, point it at the authentication backend, not directly at
CV, and keep cookie origins consistent. Restart Vite after environment changes.

Sessions use HttpOnly JWT cookies and automatic refresh. Tokens are not stored in localStorage.
The **Sample data** toggle is available after login. Uploaded validation files stay in the browser.
See the [workspace README](../../README.md) and [backend/README.md](../backend/README.md) for environment and API setup.

## Monitoring states (P0)

- A camera with no inference result is `waiting`, not zero detections. The client also accepts
  `null` from older CV API versions. Camera connectivity comes from `/health`; AI failures are
  shown separately on the camera card.
- API status is connected when all five monitoring endpoints have fresh successful responses,
  partial when only some do, and unavailable when none do. Camera outages do not imply API failure.
- Requests run as one batch, then wait five seconds before the next batch. Manual refresh cannot
  overlap an active batch. Switching demo/live or unmounting cancels outstanding requests and
  ignores late results; returning to live clears all demo data.
- Last successful receipt times are tracked separately per endpoint. Failed endpoints retain
  their last good data with a stale notice. Data also becomes stale after 15 seconds without
  a successful update. Old AI `measured_at` timestamps independently invalidate object counts,
  even when the API itself is reachable. Demo timestamps are exempt from this age check.
  Keep the browser and CV host clocks synchronized when running on separate machines.

Manual checks with the sample configuration:

1. Start the CV API and UI. `cam01` should show detections; `cam02_offline` should show a camera
   connection problem without making the observations endpoint fail.
2. Stop the API. The UI should mark retained data as stale and withhold current camera/object totals.
3. Restart the API. Polling should recover without reloading the page.
4. Toggle demo on/off while requests are pending. No demo values should remain in live mode.

## Camera inspection (P1)

Select a camera card to open its larger annotated snapshot and per-source details: input/processing
FPS, inference time, frame latency, received/dropped frames, reconnect count and latency p95.
Foam coverage is read only from `observation.analyzers.foam_coverage`. A percentage is shown only
for an `ok` measurement with a value in the 0–100 range; missing or invalid values are not shown
as `0%`. Calibration and analyzer errors are shown with their status, error text, and available
update time. The CV contract supports multiple tanks on one camera: each tank has its own scalar
foam, overflow, and water-colour measurements, and a tank without an `overflow` key is not shown
as either overflowing or clear. Legacy single-tank analyzer fields are normalized into the same
frontend measurement model. Overflow events identify their tank; water-colour changes have their
own label and details. Source lifecycle events remain part of the shared event stream but are
grouped separately in the filter. The legacy `zone_intrusion` event remains “Xâm nhập vùng”;
`foreign_object` is shown as “Dị vật”.

The read-only `GET /zones` endpoint supplies configured monitoring polygons in original-frame pixel
coordinates, class filters and dwell/leave timers, including sources with no zones. Missing/stale
zone data is marked explicitly and does not prevent the four core monitoring endpoints from working.
Configuration changes still require editing the CV YAML file and restarting CV.

Snapshots display loading/error states, time out after four seconds, and retry on the next poll.
The larger preview also has a manual retry button. Image errors are independent of camera health.
This view uses periodically refreshed JPEG snapshots; continuous video playback is not included.
Demo mode includes sample track IDs and zone configuration without making snapshot requests.

Manual checks: select each camera and tank, verify per-tank foam percentage, water colour and
timestamps, confirm missing values never appear as `0%`, and inspect calibration/error states.
Check that a tank without an `overflow` measurement has no overflow status, and that overflow,
foreign-object, water-colour, and source lifecycle events use the correct labels and filters.
Also inspect zone coordinates/timers, disconnect a source, and interrupt snapshot requests to
verify errors and retry independently of the JSON API.

### Testing without a webcam

The CV service can use its recorded sample video instead of a USB camera. In the
[CV repository](../../aiot-stream-cv), download the sample assets and select regions from the video:

```bash
python scripts/download_assets.py
python scripts/pick_roi.py --source data/vtest.avi --clean calib/clean.jpg
```

Run the CV service with a source configured to use `data/vtest.avi` to exercise the stream and
authenticated API path. This video shows a generic outdoor scene, not a wastewater tank, so its
foam percentage is not meaningful and overflow alerts are unlikely. Use the frontend's **Dữ liệu
mẫu** toggle to verify the Vietnamese event labels, filters, and example foam/error states without
relying on CV detections.

### Frontend analyzer contract

The frontend observation DTO places analyzer measurements under `analyzers`; `foam_coverage` is
read only from there and is not part of the frontend's top-level observation shape. The frontend
mock follows the same shape:

```json
{
  "status": "ok",
  "source_id": "cam01",
  "analyzers": {
    "foam_coverage": {
      "status": "ok",
      "foam_coverage_pct": 94.3,
      "updated_at": "2026-11-30T10:00:00+07:00"
    }
  }
}
```

Manual checks: verify real nested foam and water-colour measurements through the authenticated
backend; verify the legacy single-tank shape and the multi-tank array, including a tank with no
overflow analyzer. Check calibration, analyzer error, and missing-measurement displays, update
timestamps, and filters for `foreign_object`, `overflow`, and `water_colour_change`.

`Observation.tanks` is the normalized frontend shape for the CV contract's multi-tank readings
(which may arrive under top-level `tanks` or `analyzers.tanks`). Measurements remain scalar per
tank. Single-tank legacy fields such as top-level `foam_coverage` and `water_colour` are normalized
under frontend `analyzers`; they are not exposed as top-level frontend observation fields. Optional
analyzer keys indicate that the corresponding measurement is not configured, not a negative result.

## Event history and evidence (P2)

Open **Event history** to browse earlier sessions. Filter by camera (including historical cameras),
event type and local date/time; filters are sent as timezone-aware ISO instants. Apply filters to reset
pagination. Pages retain an API snapshot until **Get latest data** is selected, so incoming events
do not shift rows between pages. CSV/JSON export includes all matching events in that snapshot, not
only the current page. Demo history/export is local and explicitly labelled.

Event details show zone, track ID and dwell time. The dialog refreshes pending clip status until it
becomes ready, failed or interrupted, and cancels requests on close. Images have loading/error/retry
states. Ready browser-compatible clips play inline; unsupported codecs/player errors offer a download
fallback. Expired or missing evidence is described without showing a broken media element.

This feature requires the P2 CV API. Evidence expiry is disabled by default; configure it in the CV YAML
if desired. Keep `output/events.jsonl`, `output/evidence/` and `output/evidence-metadata/` together when
persisting/migrating data. History/export currently scans JSONL and is intended for the prototype scale.

Checks: create events, restart CV, browse old events; filter/page while new events arrive; export and
compare the full filtered count; open a pending clip; simulate an image/player failure; enable retention
in a disposable output directory and confirm history remains after evidence expires.

## Features

- **Monitoring**: source health, current observations, session metrics, recent events and event evidence.
- **Event history**: persisted events, source/type/date filters, pagination, event details, and CSV/JSON export.
- **Authentication and accounts**: backend sign-in/session refresh; account management is admin-only.
- **Data validation**: client-side JSON, JSONL/NDJSON, and CSV checks for the current event contract or the project brief's common sensor-record shape; validation report can be downloaded.
- **Feature organization**: `src/features/monitoring`, `src/features/events`, `src/features/auth`, `src/features/users`, and `src/features/data-validation`, with shared API types and client in `src/shared/api`.

Workflow editing, device control, event acknowledgement, and dataset upload are intentionally not presented as working controls: the current backend has no corresponding API. Validation is a local file check, not model-accuracy evaluation or image/video annotation review.

The current API fields and storage behavior are documented in `aiot-stream-cv/docs/data-contract.md` in the sibling CV repository.

## Browser E2E tests

Install the isolated E2E dependencies from this directory and run the Playwright suite:

```powershell
npm --prefix e2e ci
npm test
```

The tests use deterministic API fixtures for UI behavior; they do not prove live backend/CV
integration. Playwright needs a compatible Chromium browser. Install it from the E2E package
with `npx playwright install chromium`, or set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to an
installed Chrome/Chromium executable before running `npm test`.

For detailed information, refer to [E2E testing guides](./e2e/README.md).

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) so commit history is consistent and easier to scan:

```text
<type>[optional scope]: <short description>
```

Use the imperative where practical, keep the summary concise and do not end it with a period.
Common types:

| Type | Use |
|---|---|
| `feat` | Add or change user-facing functionality |
| `fix` | Correct a bug |
| `docs` | Documentation-only changes |
| `style` | Formatting or styling without behavior changes |
| `refactor` | Restructure code without changing behavior |
| `test` | Add or update tests |
| `build` | Build system or dependency changes |
| `ci` | CI configuration changes |
| `chore` | Other maintenance |
| `perf` | Performance improvement |

Examples:

```text
feat(monitoring): add source health summary
fix(validation): reject duplicate CSV headers
docs(readme): explain local API setup
refactor(api): centralize response parsing
test(validation): cover malformed JSONL rows
```

For an incompatible change, add `!` after the type/scope or include a `BREAKING CHANGE:` footer, as described in the Conventional Commits specification:

```text
feat(api)!: rename event source field
```

## Changelog

Development milestones are summarized in [CHANGELOG.md](CHANGELOG.md). They are dated notes from the current work session, not published release tags; use Git history as the source for exact commit-level dates.

## Build

```powershell
npm run build
```
