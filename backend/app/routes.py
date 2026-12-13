"""API v1: health, site-config, leads."""
import logging

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.ext.asyncio import AsyncSession

from .config import get_settings
from .database import SessionFactory, get_session
from .models import Lead
from .presets import load_presets
from .schemas import HealthResponse, LeadCreate, LeadResponse, PresetsFile
from .security import SlidingWindowLimiter, client_key, hash_ip
from .telegram import notify_lead

logger = logging.getLogger("swadow.api")

router = APIRouter(prefix="/api/v1")

leads_limiter = SlidingWindowLimiter(times=5, window_seconds=60.0, scope="leads")

ACCEPT_MESSAGE = "Заявка принята! Ответим в течение 24 часов."


@router.get("/health", response_model=HealthResponse)
async def health() -> HealthResponse:
    settings = get_settings()
    database_status: str = "ok"
    try:
        async with SessionFactory() as session:
            await session.execute(text("SELECT 1"))
    except SQLAlchemyError:
        database_status = "error"
    presets = load_presets()
    return HealthResponse(
        status="ok",
        version=settings.app_version,
        database="ok" if database_status == "ok" else "error",
        presets=len(presets.presets),
    )


@router.get("/site-config", response_model=PresetsFile)
async def site_config() -> PresetsFile:
    """Все пресеты одним ответом: Demo-панель переключается без сети."""
    return load_presets()


@router.post(
    "/leads",
    response_model=LeadResponse,
    status_code=201,
    dependencies=[Depends(leads_limiter)],
)
async def create_lead(
    payload: LeadCreate,
    request: Request,
    background_tasks: BackgroundTasks,
    session: AsyncSession = Depends(get_session),
) -> LeadResponse:
    # Honeypot: боты заполняют скрытое поле «website». Имитируем успех, ничего не сохраняя.
    if payload.website.strip():
        logger.info("Honeypot сработал, заявка отклонена молча")
        return LeadResponse(id=0, message=ACCEPT_MESSAGE)

    lead = Lead(
        name=payload.name,
        email=str(payload.email),
        message=payload.message,
        company=payload.company or None,
        budget=payload.budget or None,
        preset=payload.preset,
        ip_hash=hash_ip(client_key(request)),
        user_agent=request.headers.get("user-agent", "")[:200],
    )
    try:
        session.add(lead)
        await session.commit()
        await session.refresh(lead)
    except SQLAlchemyError as error:
        await session.rollback()
        logger.error("Ошибка сохранения заявки: %s", error)
        raise HTTPException(
            status_code=503,
            detail="Хранилище временно недоступно. Попробуйте позже или напишите нам напрямую.",
        ) from error

    background_tasks.add_task(notify_lead, payload, lead.id)
    return LeadResponse(id=lead.id, message=ACCEPT_MESSAGE)