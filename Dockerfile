# ===== Stage 1: сборка фронтенда =====
FROM node:20-alpine AS frontend-build
WORKDIR /build

COPY frontend/package.json ./frontend/package.json
RUN cd frontend && npm install --no-audit --no-fund

COPY shared ./shared
COPY frontend ./frontend
RUN cd frontend && npm run build

# ===== Stage 2: Python runtime (API + статика SPA) =====
FROM python:3.12-slim AS runtime
WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

COPY backend/requirements.txt ./requirements.txt
RUN pip install --no-cache-dir -r requirements.txt

COPY backend/app ./app
COPY shared ./shared
COPY --from=frontend-build /build/frontend/dist ./static

ENV PRESETS_PATH=/app/shared/presets.json \
    STATIC_DIR=/app/static \
    DATABASE_URL=sqlite+aiosqlite:////app/data/swadow.db

RUN mkdir -p /app/data \
    && useradd --create-home --uid 10001 swadow \
    && chown -R swadow:swadow /app
USER swadow

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/api/v1/health', timeout=4)" || exit 1

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--proxy-headers"]