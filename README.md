# Industrial AIoT Monitoring

A camera-based monitoring prototype for wastewater treatment tanks, made of a computer vision pipeline, a FastAPI backend and a web dashboard. All source code is managed in a single Git repository at the project root.

## Features

- Read sample videos, webcams, or RTSP/HTTP streams; detect and track objects with YOLOv8 and ByteTrack.
- Measure each tank about twice a second: foam coverage (%), overflow over the rim, and water colour.
- Raise events for overflow, foreign objects on the water surface, water colour changes and camera outages, with an evidence image and clip.
- Raise `foam_high` alerts in the backend when foam stays above a per-tank threshold for a set time.
- Alert workflow: New → In progress → Resolved / False alarm, with assignee, notes and a timeline.
- Foam trend charts (1, 6 and 24 hours), live snapshots refreshed every 3 seconds, camera and processing metrics.
- Event history with filters and paging; export it as CSV or JSON.
- `admin` / `operator` roles. Administrators create, lock and unlock accounts, change roles, reset passwords and set tank names and thresholds.
- Users change their own password and can see or revoke their sign-in sessions.

The earlier person / restricted-zone demo is still available (see [Configure video sources](#configure-video-sources)).

## Architecture

```text
Camera / RTSP / sample video
          |
          v
cv-api (YOLOv8 + ByteTrack + tank analyzers) --> output/ (events, images, clips)
          ^
          | Internal HTTP
          |
Browser --> frontend (Next.js)     --> FastAPI backend --> PostgreSQL
            localhost:3000              localhost:8000      accounts, sessions, tanks,
                                        + background worker readings, alerts
```

The `frontend` Compose service builds the Next.js dashboard in `industrial-aiot-framework/frontend-v2`. The legacy React dashboard in `industrial-aiot-framework/frontend` is kept in the repository but no longer started by Compose; run it with Vite if needed (see below). Both frontends forward `/api` requests to the backend. The backend authenticates users, forwards monitoring read requests to the CV API and stores its own data in PostgreSQL. A background worker in the backend:

- copies new CV events into the alert inbox every 3 seconds, merging repeats of a problem into its open alert;
- stores the analyzer readings (foam, overflow, colour) every 3 seconds for the trend charts, keeping 7 days;
- raises `foam_high` alerts from those readings, with a snapshot taken when the threshold was crossed.

PostgreSQL and the CV API do not expose ports to the host in the current Compose configuration. The backend is published on `127.0.0.1:8000` only.

## Project structure

```text
aiot/
├── compose.yaml                     # Four Docker Compose services
├── .env.example                     # Environment configuration template
├── aiot-stream-cv/                  # Video pipeline, AI, tank analyzers, events and HTTP API
│   ├── aiot/
│   ├── config.yaml                  # Configuration for running Python directly
│   ├── config.docker.wastewater.yaml  # Docker default: wastewater tank monitoring
│   ├── config.docker.yaml           # Docker alternative: person / restricted-zone demo
│   ├── data/gemini/                 # Sample wastewater tank clips
│   ├── scripts/download_assets.py
│   └── output/                      # Generated data, excluded from Git
└── industrial-aiot-framework/
    ├── backend/                     # FastAPI, SQLAlchemy, Alembic, JWT, background worker
    ├── frontend-v2/                 # Next.js dashboard (current, Compose service `frontend`)
    └── frontend/                    # React + Vite dashboard (legacy, not in Compose)
```

## Run with Docker

Requires Docker Engine or Docker Desktop with Docker Compose v2. The initial build needs Internet access to download images, dependencies, model weights and fonts. The CV image currently uses Python 3.11 and PyTorch CPU; no GPU is required.

Run the following commands from the project root containing `compose.yaml`.

1. If `.env` does not exist, create it from the template:

   ```bash
   cp .env.example .env
   ```

   If you already have `.env`, keep it and check the variables below.

2. Configure `.env`:

   | Variable | Description |
   |---|---|
   | `POSTGRES_DB` | Database name; defaults to `aiot` |
   | `POSTGRES_USER` | Database user; defaults to `aiot` |
   | `POSTGRES_PASSWORD` | Required database password |
   | `JWT_SECRET_KEY` | JWT signing key, at least 32 characters |
   | `ADMIN_EMAIL` | Initial administrator email |
   | `ADMIN_PASSWORD` | Initial administrator password, 10–128 characters |
   | `COOKIE_SECURE` | `false` for localhost over HTTP; `true` when serving over HTTPS |
   | `ALLOWED_ORIGINS` | Optional JSON array of allowed frontend origins |
   | `CV_CONFIG` | Optional CV configuration file; defaults to `config.docker.wastewater.yaml` |

   Keep `.env` out of Git. Share configuration templates without secrets through `.env.example`.

3. Build and start the services:

   ```bash
   docker compose up -d --build
   docker compose ps
   ```

4. Open the dashboard at **http://localhost:3000** and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`. Backend API documentation is available at **http://localhost:8000/docs**.

The backend runs migrations automatically and creates the initial administrator only when the users table is empty. Changing `ADMIN_PASSWORD` in `.env` later does not change an existing account's password. Likewise, changing PostgreSQL initialization variables does not reset the database password in an existing volume.

When to rebuild:

| Change | Command |
|---|---|
| Backend code | `docker compose up -d --build backend` |
| Dashboard code (`frontend-v2/`) | `docker compose up -d --build frontend` |
| `.env` values | `docker compose up -d` (no build needed) |
| CV configuration file | `docker compose restart cv-api` |

## Configure video sources

By default the CV service runs [aiot-stream-cv/config.docker.wastewater.yaml](aiot-stream-cv/config.docker.wastewater.yaml): four looping clips from `data/gemini/`, one camera per tank (`gemini1_bot_nau`, `gemini2_be_suc_khi`, `gemini3_tran_be`, `gemini4_vat_la`). For each source the file defines:

- the foreign-object zone (`zones`), with the object classes, minimum dwell time and foam filter;
- the analyzers: `foam_coverage` (method and region), `water_colour` (region) and `overflow` (check zone and cooldown).

After editing the file:

```bash
docker compose restart cv-api
```

- Polygon coordinates use pixels in the original video frame.
- Inside a container, `127.0.0.1` refers to that container itself. For a real camera, use an address reachable from the container.
- To use a video file on the host, add a bind mount in `compose.yaml` and set `uri` to the path inside the container.
- "Water colour change" events are only raised when `water_colour.confirm_s` is set for a source.
- The sample model is YOLOv8 trained on COCO, so it recognises few kinds of floating waste. A model trained on floating waste is needed for reliable foreign-object detection.

Tank names, areas and foam thresholds are not in this file: administrators set them in the dashboard (tank page → *Ngưỡng cảnh báo*). They are stored in PostgreSQL.

To run the earlier person / restricted-zone demo instead, set `CV_CONFIG=config.docker.yaml` in `.env` and run `docker compose up -d cv-api`.

## Data storage and operations

| Location | Data |
|---|---|
| Compose Docker volume `postgres_data` | Accounts, sessions, tank settings, analyzer readings (7 days), alerts and their timelines, `foam_high` snapshots |
| `aiot-stream-cv/output/events.jsonl` | Event history |
| `aiot-stream-cv/output/evidence/` | Evidence images and clips |
| `aiot-stream-cv/output/evidence-metadata/` | Evidence lifecycle states |
| `aiot-stream-cv/output/metrics.json` | Statistics written when the pipeline exits |

Preserve the entire `output/` directory and the database volume when backing up or moving the project. Evidence retention limits are disabled by default and the looping sample clips produce evidence continuously; set `events.retention_days` and `events.max_evidence_mb` in the CV configuration to remove old evidence. Event records and alerts remain available after their evidence expires.

```bash
# View recent logs
docker compose logs --tail=100 backend cv-api frontend

# Check backend health and readiness
curl http://localhost:8000/healthz
curl http://localhost:8000/readyz

# Stop the services while preserving the database volume and output directory
docker compose down
```

Running `docker compose down -v` deletes the database volume, including accounts, sessions, tank settings and alerts. The `output/` directory is a separate bind mount and is not deleted by this command.

## Frontend development

Start the services with Compose as described above, then run the dashboard you want to work on.

frontend-v2 (Next.js):

```bash
cd industrial-aiot-framework/frontend-v2
npm ci
npm run dev
```

Open http://localhost:3000; stop the `frontend` container first (`docker compose stop frontend`) because it uses the same port. Next.js proxies `/api` to `http://127.0.0.1:8000`. Run `npm run typecheck` and `npm run build` to check the code.

Legacy frontend (Vite):

```bash
cd industrial-aiot-framework/frontend
npm ci
npm run dev
```

Open the URL shown by Vite, which defaults to http://localhost:5173.

Instructions for running Python directly and setting up the backend separately are available in the component READMEs below.

## Source control

The root `.gitignore` works together with the component `.gitignore` files to exclude local environments, dependencies, caches, builds, downloaded models/videos, and runtime data. Keep `.env.example` files, YAML configuration, Dockerfiles, migrations, and `package-lock.json` in Git so the project can be rebuilt.

## Component documentation

- [Computer vision pipeline](aiot-stream-cv/README.md)
- [CV API data contract](aiot-stream-cv/docs/data-contract.md)
- [CV implementation status and limitations](aiot-stream-cv/docs/status.md)
- [Backend, authentication and alerts](industrial-aiot-framework/backend/README.md)
- [Dashboard (frontend-v2)](industrial-aiot-framework/frontend-v2/README.md)
- [Legacy dashboard](industrial-aiot-framework/frontend/README.md)
- [Third-party notices](aiot-stream-cv/THIRD_PARTY_NOTICES.md)

This is a prototype. Detection and analyzer accuracy have not been evaluated on labelled video, and event history currently reads from JSONL. The project has no license file of its own yet; see the third-party notices for Ultralytics YOLOv8 licensing terms.
