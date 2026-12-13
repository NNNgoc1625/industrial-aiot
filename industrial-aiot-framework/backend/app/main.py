import asyncio
import logging
import re
from contextlib import asynccontextmanager, suppress

import httpx
from fastapi import Depends, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select, text
from sqlalchemy.exc import SQLAlchemyError
from starlette.concurrency import run_in_threadpool
from starlette.responses import JSONResponse, StreamingResponse

from .api import routers
from .config import get_settings
from .database import Session, engine
from .models import User
from .routes import router
from .security import Identity, authenticated, passwords
from .services.worker import Worker

settings = get_settings()
log = logging.getLogger(__name__)


async def initialize_admin():
    async with Session.begin() as db:
        await db.execute(text("SELECT pg_advisory_xact_lock(82901404)"))
        if await db.scalar(select(User.id).limit(1)) is None:
            hashed = await run_in_threadpool(passwords.hash, settings.admin_password.get_secret_value())
            db.add(
                User(
                    display_name="Administrator",
                    email=str(settings.admin_email).casefold(),
                    password_hash=hashed,
                    role="admin",
                )
            )
            log.info("Initial administrator created")


@asynccontextmanager
async def lifespan(app: FastAPI):
    await initialize_admin()
    async with httpx.AsyncClient(
        timeout=httpx.Timeout(30, connect=3), follow_redirects=False, trust_env=False
    ) as client:
        app.state.cv_client = client
        app.state.worker = Worker(client)
        task = asyncio.create_task(app.state.worker.run(), name="cv-sync")
        try:
            yield
        finally:
            task.cancel()
            with suppress(asyncio.CancelledError):
                await task
            await engine.dispose()


app = FastAPI(title="Industrial AIoT Backend", version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "X-CSRF-Token", "Range"],
    expose_headers=["Content-Disposition", "Content-Range", "Accept-Ranges"],
)
app.include_router(router)
for api_router in routers:  # before the catch-all CV proxy below
    app.include_router(api_router)


@app.exception_handler(SQLAlchemyError)
@app.exception_handler(OSError)
@app.exception_handler(TimeoutError)
async def database_error(request: Request, error: Exception):
    # asyncpg can surface DNS/connect/timeouts directly when PostgreSQL is offline.
    # Do not expose statements, connection strings or password parameters to clients/logs.
    log.error("Database operation unavailable: %s", type(error).__name__)
    return JSONResponse({"detail": "Cơ sở dữ liệu tạm thời chưa sẵn sàng. Vui lòng thử lại."}, status_code=503)


@app.exception_handler(RequestValidationError)
async def invalid_input(request: Request, error: RequestValidationError):
    # Validation messages must never echo submitted passwords back to the browser.
    issues = [{"loc": item["loc"], "msg": item["msg"], "type": item["type"]} for item in error.errors()]
    return JSONResponse({"detail": issues}, status_code=422)


@app.get("/healthz", include_in_schema=False)
async def health():
    return {"status": "ok"}


@app.get("/readyz", include_in_schema=False)
async def ready():
    async with engine.connect() as connection:
        await connection.execute(text("SELECT 1"))
    return {"status": "ready"}


CV_PATH = re.compile(
    r"(?:health|observations|metrics|zones|events(?:/[^/]+)?|snapshot/[^/]+\.jpg|evidence/[^/]+\.(?:jpg|mp4))"
)


@app.get("/api/{path:path}", include_in_schema=False)
async def cv_proxy(path: str, request: Request, identity: Identity = Depends(authenticated)):
    if not CV_PATH.fullmatch(path):
        raise HTTPException(404, "Không tìm thấy API.")
    url = httpx.URL(settings.cv_api_url).copy_with(path="/" + path, query=request.url.query.encode())
    headers = {"Accept-Encoding": "identity"}
    if "range" in request.headers:
        headers["Range"] = request.headers["range"]
    client = request.app.state.cv_client
    try:
        upstream = await client.send(client.build_request("GET", url, headers=headers), stream=True)
    except httpx.RequestError as exc:
        raise HTTPException(503, "CV service tạm thời chưa kết nối được.") from exc
    allowed = {"content-type", "content-length", "content-disposition", "content-range", "accept-ranges"}
    response_headers = {key: value for key, value in upstream.headers.items() if key in allowed}
    response_headers["Cache-Control"] = "no-store"

    async def stream_body():
        try:
            async for chunk in upstream.aiter_raw():
                yield chunk
        finally:
            await upstream.aclose()

    return StreamingResponse(stream_body(), status_code=upstream.status_code, headers=response_headers)
