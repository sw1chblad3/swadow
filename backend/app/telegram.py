"""Опциональная доставка заявок в Telegram. Никогда не роняет запрос клиента."""
import logging

import httpx

from .config import get_settings
from .schemas import LeadCreate

logger = logging.getLogger("swadow.telegram")


async def notify_lead(lead: LeadCreate, lead_id: int) -> None:
    """Фоновая задача: plain-text (без parse_mode → исключена任何一种 инъекция разметки)."""
    settings = get_settings()
    if not settings.telegram_enabled:
        return
    lines = [
        f"🔔 Новая заявка #{lead_id} — swadow",
        f"Пресет: {lead.preset}",
        f"Имя: {lead.name}",
        f"Email: {lead.email}",
    ]
    if lead.company:
        lines.append(f"Компания: {lead.company}")
    if lead.budget:
        lines.append(f"Смета с калькулятора: {lead.budget}")
    lines.append(f"Сообщение: {lead.message[:1500]}")
    text = "\n".join(lines)
    url = f"https://api.telegram.org/bot{settings.telegram_bot_token}/sendMessage"
    payload = {
        "chat_id": settings.telegram_chat_id,
        "text": text,
        "disable_web_page_preview": True,
    }
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            response = await client.post(url, json=payload)
            if response.is_success:
                logger.info("Заявка #%s доставлена в Telegram", lead_id)
            else:
                logger.warning("Telegram вернул %s для заявки #%s", response.status_code, lead_id)
    except httpx.HTTPError as error:
        logger.warning("Telegram недоступен для заявки #%s: %s", lead_id, error)