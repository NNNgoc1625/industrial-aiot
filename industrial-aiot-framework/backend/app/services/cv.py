"""Small helpers around the shared httpx client that talks to the CV service."""

from datetime import datetime

import httpx

from ..config import get_settings


def url(path: str) -> httpx.URL:
    return httpx.URL(get_settings().cv_api_url).copy_with(path=path)


async def get_json(client: httpx.AsyncClient, path: str, params: dict | None = None):
    response = await client.get(url(path), params=params, timeout=10)
    response.raise_for_status()
    return response.json()


async def get_bytes(client: httpx.AsyncClient, path: str) -> bytes | None:
    try:
        response = await client.get(url(path), timeout=10)
    except httpx.HTTPError:
        return None
    return response.content if response.status_code == 200 else None


def parse_time(value: str) -> datetime:
    return datetime.fromisoformat(value)
