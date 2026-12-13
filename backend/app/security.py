"""Rate limiting (sliding window), санитизация ввода, приватный хеш IP."""
import asyncio
import hashlib
import math
import re
import time
from collections import deque

from fastapi import HTTPException, Request

from .config import get_settings

_CONTROL_CHARS = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]")
_HTML_TAGS = re.compile(r"<[^>]*>")


def sanitize_text(value: str) -> str:
    """Убираем управляющие символы и HTML-теги; храним только чистый текст."""
    cleaned = _CONTROL_CHARS.sub("", value)
    cleaned = _HTML_TAGS.sub("", cleaned)
    return cleaned.strip()


def client_key(request: Request) -> str:
    """Ключ клиента для лимитера. X-Forwarded-For учитываем только за доверенным прокси."""
    settings = get_settings()
    if settings.trust_proxy:
        forwarded = request.headers.get("x-forwarded-for", "")
        first = forwarded.split(",")[0].strip()
        if first:
            return first
    if request.client is not None:
        return request.client.host
    return "unknown"


def hash_ip(ip: str) -> str:
    """IP не храним в открытом виде — только солёный SHA-256 (приватность + антиспам)."""
    salt = get_settings().privacy_salt
    return hashlib.sha256(f"{ip}:{salt}".encode("utf-8")).hexdigest()[:32]


class SlidingWindowLimiter:
    """Асинхронный лимитер со скользящим окном. Работает и как dependency, и из middleware."""

    def __init__(self, times: int, window_seconds: float, scope: str) -> None:
        self._times = times
        self._window = window_seconds
        self._scope = scope
        self._hits: dict[str, deque[float]] = {}
        self._lock = asyncio.Lock()

    async def hit(self, key: str) -> float | None:
        """Возвращает None, если запрос разрешён, иначе секунды до разблокировки."""
        now = time.monotonic()
        async with self._lock:
            bucket = self._hits.get(key)
            if bucket is None:
                bucket = deque()
                self._hits[key] = bucket
            while bucket and bucket[0] <= now - self._window:
                bucket.popleft()
            if len(bucket) >= self._times:
                return max(self._window - (now - bucket[0]), 0.1)
            bucket.append(now)
            if len(self._hits) > 10_000:
                for stale_key in [k for k, v in self._hits.items() if not v]:
                    del self._hits[stale_key]
            return None

    async def __call__(self, request: Request) -> None:
        retry_after = await self.hit(f"{self._scope}:{client_key(request)}")
        if retry_after is not None:
            raise HTTPException(
                status_code=429,
                detail="Слишком много запросов. Подождите немного и попробуйте снова.",
                headers={"Retry-After": str(math.ceil(retry_after))},
            )