"""ORM-модели SQLAlchemy 2.0 (typed Mapped)."""
from datetime import datetime

from sqlalchemy import DateTime, String, Text, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    """Базовый класс всех моделей."""


class Lead(Base):
    """Заявка с сайта. IP хранится только как солёный хеш."""

    __tablename__ = "leads"

    id: Mapped[int] = mapped_column(primary_key=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), nullable=False
    )
    name: Mapped[str] = mapped_column(String(80), nullable=False)
    email: Mapped[str] = mapped_column(String(254), nullable=False)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    company: Mapped[str | None] = mapped_column(String(80), nullable=True)
    budget: Mapped[str | None] = mapped_column(String(60), nullable=True)
    preset: Mapped[str] = mapped_column(String(16), nullable=False)
    ip_hash: Mapped[str] = mapped_column(String(32), index=True, nullable=False)
    user_agent: Mapped[str] = mapped_column(String(200), default="", nullable=False)