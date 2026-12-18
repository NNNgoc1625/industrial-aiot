# Changelog

The dated entries below are development milestones, not published releases or a substitute
for Git commit history. The npm package version is maintained separately in `package.json`.

## 0.1.0-dev.1 - 2026-12-06

### Next.js frontend foundation

- Added the Next.js App Router dashboard with sign-in, authenticated pages, and role-aware
  navigation for monitoring, tanks, alerts, event history, system status, users, and profile.
- Added reusable atom, molecule, organism, and template components for the operator interface.
- Added typed API clients and TanStack Query hooks for authentication, CV data, alerts, tanks,
  system status, and user management.
- Configured same-origin `/api/*` rewrites to the backend so browser requests can use the
  application's session cookies.
- Added tank snapshots, analyzer readings, foam trends, event evidence states, alert actions,
  account controls, and threshold editing.
- Added a standalone-output Docker build and documented local and Compose-based startup.

## 0.1.0-dev.2 - 2026-12-14

### Tank state and multi-tank monitoring

- Combined camera health, observations, metrics, and backend tank settings into per-camera views.
- Added multi-tank analyzer presentation, including foam, overflow zones, and water-colour
  readings.
- Distinguished offline, stale, analyzer-fault, overflow, foam, and normal tank states, and
  avoided presenting unavailable analyzer readings as zero.
- Improved tank cards, readings, event labels and detail fields, alert/event tables, and camera
  metrics for the updated tank and analyzer data.
- Added support for polling the current tank and event data through the shared query hooks.

## 0.1.0-dev.3 - 2026-12-19

### Frontend-v2 report and visual evidence

- Added the standalone report chapter, preview PDF, and bibliography under `docs/report/`.
- Documented v2 use cases, functional and non-functional requirements, architecture, API
  integration, implementation scope, and verification limitations.
- Added desktop screenshots for the login, overview, tank, alert, event-history, and system
  pages. Screenshots use synthetic API responses and are visual documentation, not E2E results.
- Recorded that the legacy Vite frontend's Playwright results do not represent test results for `frontend-v2/`.
