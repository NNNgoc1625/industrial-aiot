"""Tests run against a real PostgreSQL (the models use JSONB and date_bin), in their own database `aiot_test`."""

import os
from pathlib import Path

# Set before the app is imported: it reads its settings once. POSTGRES_DB is forced, so a developer's .env can never
# point the tests at real data.
os.environ.update(
    POSTGRES_HOST=os.environ.get("TEST_POSTGRES_HOST", "localhost"),
    POSTGRES_PORT=os.environ.get("TEST_POSTGRES_PORT", "5432"),
    POSTGRES_USER=os.environ.get("TEST_POSTGRES_USER", "aiot"),
    POSTGRES_PASSWORD=os.environ.get("TEST_POSTGRES_PASSWORD", "test"),
    POSTGRES_DB="aiot_test",
    JWT_SECRET_KEY="test-secret-key-that-is-long-enough",
    ADMIN_EMAIL="admin@example.com",
    ADMIN_PASSWORD="test-password",
)

import pytest
from alembic import command
from alembic.config import Config
from app.config import get_settings
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine
from sqlalchemy.pool import NullPool


@pytest.fixture
def anyio_backend():
    return "asyncio"


@pytest.fixture(scope="session")
def schema():
    command.upgrade(Config(str(Path(__file__).parents[1] / "alembic.ini")), "head")


@pytest.fixture
async def session_factory(schema, anyio_backend):
    """Replacement for app.database.Session; everything a test commits is rolled back at its end."""
    engine = create_async_engine(get_settings().database_url, poolclass=NullPool)
    async with engine.connect() as connection:
        transaction = await connection.begin()
        yield async_sessionmaker(connection, expire_on_commit=False, join_transaction_mode="create_savepoint")
        await transaction.rollback()
    await engine.dispose()


@pytest.fixture
async def db(session_factory):
    async with session_factory() as session:
        yield session
