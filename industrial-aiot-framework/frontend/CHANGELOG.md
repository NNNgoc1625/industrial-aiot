# Changelog

The dated entries below are development milestones, not published releases or a substitute
for Git commit history.

## 0.1.0-dev.1 - 2026-10-23

### Frontend foundation

- Added the React and TypeScript operator app shell and feature-based project structure.
- Added live monitoring for CV source health, observations, metrics, and recent events.
- Added event details with available snapshot and clip evidence links.
- Added the shared CV API client, typed DTOs, runtime response checks, configurable API URL,
  explicit demo mode, and API error states.
- Added local-only validation for event and sensor CSV, JSON, JSONL, and NDJSON records, with a
  downloadable report.

## 0.1.0-dev.2 - 2026-10-24

### UI organization and readability

- Grouped stylesheet rules under component-oriented section headers.
- Formatted CSS rules and declarations into readable multiline blocks.
- Kept responsive styles grouped by screen-size breakpoint.

## 0.1.0-dev.3 - 2026-10-24

### Data examples and code documentation

- Added block comments for complex codes

## 0.1.0-dev.4 - 2026-10-24

### Team setup and contribution guidance

- Documented how to clone the CV API and frontend and run them together.
- Added API host/port, LAN connectivity and local-network safety guidance.
- Documented Conventional Commit message types and examples.

## 0.1.0-dev.5 - 2026-11-27

### CV analyzer monitoring and overflow alerts

- Added per-camera foam coverage readings, calibration progress, and a separate last-update time.
- Added live overflow status and overflow event labels, summaries, alert filtering, and event details.
- Added foreign-object event labels, alert filtering, details, and local validation support.
- Reorganized camera metrics into three rows, with stacked zone/analyzer values and consistent 14px sans-serif typography.
- Added zone identifiers and wastewater-focused sample events to the monitoring UI.

## 0.1.0-dev.6 - 2026-12-04

### CV analyzer DTO and foam monitoring

- Read foam coverage only from `observation.analyzers.foam_coverage`, and removed the top-level observation field from the DTO/parser.
- Updated demo observations to match the nested analyzer contract and added an analyzer-error example.
- Show foam analyzer errors and timestamps without manufacturing a `0%` reading.
- Updated the browser title, monitoring copy, and frontend README for wastewater-tank operation.
- Restructure `RestrictedZone` to generic `Zone` DTOs with event-type support and display foreign-object bounding boxes in event details.
- Kept wire-format status and event-type values unchanged while presenting their user-facing labels in Vietnamese.
- Localized API connection-state labels in the monitoring dashboard.
- Documented recorded-video testing for setups without a webcam and its limits for foam/overflow validation.

## 0.1.0-dev.7 - 2026-12-04

### Multi-tank and water-colour monitoring

- Added normalized per-tank foam, overflow, and water-colour measurements, including legacy single-tank field compatibility.
- Displayed each tank's analyzer readings independently and omitted overflow status when that tank has no overflow analyzer.
- Added `water_colour_change` event labels, summaries, details, alert filtering, and validation support.
- Grouped source lifecycle event filters separately from analyzer alerts and updated demo fixtures and contract documentation.

## 0.1.0-dev.8 - 2026-12-17

### Playwright end-to-end testing

- Added an isolated Playwright E2E package for authentication, role-gated account access,
  monitoring warnings, foam readings, foreign-object and overflow filters, event-history
  details/filters/CSV and JSON exports, and browser-local file validation.
- Added separate cases for sensor NDJSON validation, the 50,000-record limit, and the
  10 MiB file-size limit.
- Added `frontend/e2e/README.md` with prerequisites, browser setup, serial test commands,
  fixture behavior, and the wide-display testing boundary.
- Verified all 13 wide-display Chromium test cases against the Vite development server.

### Frontend report chapter

- Added Ngọc's frontend report source as `frontend/docs/report/fe_chapter.tex`.
- Added `fe_preview.tex` and `fe_preview.pdf` as standalone previews derived from
  `fe_chapter.tex`, retaining the HCMUT-report LaTeX structure and placeholders.
- Added `fe_refs.bib` with source-backed citations for React state management, Playwright
  testing practices, WCAG 2.2, WAI-ARIA authoring guidance, and use case specification guidance.
- Documented frontend use cases, functional and non-functional requirements, wide-display
  UI architecture, API integration, E2E evidence, limitations, and future work.

### Report figures and E2E run evidence

- Replaced the dashboard, event-history, and architecture placeholders in `fe_chapter.tex`
  with real wide-desktop (1440 px) screenshots and a TikZ architecture diagram, and added
  the event-detail and data-validation screenshots under `docs/report/figures/`.
- Replaced the use-case TikZ block with image `ngoc-use-case-diagram.png`.
- Recorded the latest Playwright run (13 passed on Chrome 159.0.8154.59, Playwright 1.66.0, with
  fixture data on the legacy frontend) with a per-test result table.
- Stopped tracking `e2e/test-results/.last-run.json` and added `e2e/test-results/` to
  `.gitignore`.
