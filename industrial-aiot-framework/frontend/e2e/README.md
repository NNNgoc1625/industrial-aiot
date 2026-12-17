# Frontend End-to-End Tests

This Playwright suite verifies wide-display browser behavior for the industrial AIoT operator
console. It uses mocked authentication and API responses. It does **not** require the CV stream,
PostgreSQL, or a live FastAPI backend and it does not prove live system integration.

## Prerequisites

- Node.js 20 or newer
- npm
- One supported browser: Playwright Chromium or an installed Google Chrome/Chromium
- The frontend dependencies installed

From the repository root, PowerShell:

```powershell
Set-Location industrial-aiot-framework\frontend
npm ci
npm --prefix e2e ci
```

On this repository, Node 20 or 22 LTS is recommended. Node 25 may work but is not the project’s
primary test target.

## Install a browser

To use the isolated Playwright Chromium browser:

```powershell
npx --prefix e2e playwright install chromium
```

To use an installed Chrome executable instead:

```powershell
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH="C:\Program Files\Google\Chrome\Application\chrome.exe"
```

If no browser executable is configured, Playwright must find its isolated Chromium installation.

## Run the suite

Run all tests with one worker, as defined by the E2E package:

```powershell
npm test
```

Equivalent direct commands:

```powershell
Set-Location industrial-aiot-framework\frontend\e2e
npm test
npx playwright test --workers=1
```

Run one feature file:

```powershell
npx playwright test login.spec.ts --workers=1
```

List test files:

```powershell
npx playwright test --list
```

Open an HTML trace from a failed run:

```powershell
npx playwright show-trace test-results\<trace-folder>\trace.zip
```

Trace files are written inside `e2e/test-results/`.

## Current suite

The suite covers:

- login, invalid credentials, operator access, and logout;
- administrator-only account navigation and password-confirmation validation;
- foam measurements and analyzer/camera warning states;
- foreign-object and overflow recent-event filters;
- persisted event-history filters, event details, and CSV/JSON exports;
- valid and invalid CSV and NDJSON validation;
- unsupported file types and 10 MiB / 50,000-row limits;
- report download behavior.

The existing test configuration starts Vite on `http://127.0.0.1:4173` and uses a 1280-pixel
class Chromium desktop context. Testing currently focuses on wide desktop display behavior.

## Fixture behavior

Tests use a mock operator or administrator for `/api/auth/me`, mock login/logout responses where
needed, and deterministic demo monitoring fixtures. The Vite server must start successfully before
tests navigate to `/`.

Do not interpret a passing fixture test as confirmation of:

- a live FastAPI or PostgreSQL deployment;
- a real camera or CV stream;
- evidence generation or clip playback;
- live event delivery latency;
- responsive behavior on tablet or mobile widths.
