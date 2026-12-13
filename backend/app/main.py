"""Точка входа: фабрика приложения, middleware безопасности, раздача SPA."""
import logging
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from .config import get_settings
from .database import engine, init_db
from .presets import load_presets
from .routes import router
from .security import SlidingWindowLimiter, client_key

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
logger = logging.getLogger("swadow")

CSP = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline'; "
    "img-src 'self' data: https:; "
    "font-src 'self' data:; "
    "connect-src 'self'; "
    "object-src 'none'; "
    "base-uri 'self'; "
    "frame-ancestors 'none'"
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    await init_db()
    presets = load_presets()
    logger.info(
        "🩸 swadow API запущен: %s пресета, версия %s",
        len(presets.presets),
        get_settings().app_version,
    )
    yield
    await engine.dispose()


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="swadow API",
        description="White-label showreel engine. Разработчик: siqre.",
        version=settings.app_version,
        lifespan=lifespan,
        docs_url="/docs" if settings.docs_enabled else None,
        redoc_url=None,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins_list,
        allow_credentials=False,
        allow_methods=["GET", "POST", "OPTIONS"],
        allow_headers=["Content-Type"],
        max_age=600,
    )

    global_limiter = SlidingWindowLimiter(times=240, window_seconds=60.0, scope="global")

    @app.middleware("http")
    async def guard(
        request: Request,
        call_next: Callable[[Request], Awaitable[Response]],
    ) -> Response:
        path = request.url.path
        if path.startswith("/api/"):
            retry_after = await global_limiter.hit(f"global:{client_key(request)}")
            if retry_after is not None:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Слишком много запросов. Подождите минуту."},
                    headers={"Retry-After": str(int(retry_after) + 1)},
                )
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
        if not path.startswith(("/docs", "/openapi.json", "/api/")):
            response.headers["Content-Security-Policy"] = CSP
        return response

    @app.exception_handler(Exception)
    async def unhandled_error(request: Request, error: Exception) -> JSONResponse:
        logger.exception("Необработанная ошибка на %s: %s", request.url.path, error)
        return JSONResponse(
            status_code=500,
            content={"detail": "Внутренняя ошибка сервера. Мы уже разбираемся."},
        )

    app.include_router(router)

    static_dir = Path(settings.static_dir)
    if not static_dir.is_absolute():
        static_dir = (Path(__file__).resolve().parents[1] / static_dir).resolve()

    if static_dir.is_dir() and (static_dir / "index.html").is_file():
        assets_dir = static_dir / "assets"
        if assets_dir.is_dir():
            app.mount("/assets", StaticFiles(directory=assets_dir), name="assets")
        static_root = static_dir.resolve()

        @app.get("/{full_path:path}", include_in_schema=False)
        async def spa(full_path: str) -> Response:
            if full_path.startswith("api/"):
                return JSONResponse(status_code=404, content={"detail": "Not found"})
            candidate = (static_dir / full_path).resolve()
            if (
                full_path
                and candidate.is_file()
                and candidate.is_relative_to(static_root)
            ):
                return FileResponse(candidate)
            return FileResponse(static_dir / "index.html")
    else:
        @app.get("/", include_in_schema=False)
        async def root() -> JSONResponse:
            return JSONResponse(
                {
                    "name": "swadow-api",
                    "developer": "siqre",
                    "docs": "/docs" if settings.docs_enabled else "disabled",
                    "health": "/api/v1/health",
                }
            )

    return app


app = create_app()