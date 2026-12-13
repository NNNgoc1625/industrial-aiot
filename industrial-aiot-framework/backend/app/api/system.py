"""Service status for the dashboard: backend, database, CV service and the background worker."""

import time

import httpx
from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy import text

from ..database import Session
from ..security import Identity, authenticated
from ..services import cv

router = APIRouter(prefix="/api/system", tags=["System"])


async def _database() -> dict:
    started = time.perf_counter()
    try:
        async with Session() as db:
            version = await db.scalar(text("SHOW server_version"))
        return {"ok": True, "version": version, "latency_ms": round((time.perf_counter() - started) * 1000, 1)}
    except Exception as exc:
        return {"ok": False, "error": exc.__class__.__name__}


async def _cv(client: httpx.AsyncClient) -> dict:
    started = time.perf_counter()
    try:
        health = await cv.get_json(client, "/health")
        return {
            "ok": True,
            "sources": len(health.get("sources", [])),
            "latency_ms": round((time.perf_counter() - started) * 1000, 1),
        }
    except (httpx.HTTPError, ValueError) as exc:
        return {"ok": False, "error": exc.__class__.__name__}


@router.get("/status")
async def status(request: Request, response: Response, identity: Identity = Depends(authenticated)):
    response.headers["Cache-Control"] = "no-store"
    return {
        "backend": {"ok": True},
        "database": await _database(),
        "cv": await _cv(request.app.state.cv_client),
        "worker": request.app.state.worker.status,
    }
