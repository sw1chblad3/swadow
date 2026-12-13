"""Конфигурация приложения через переменные окружения / .env."""
from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Все настройки читаются из окружения; секреты никогда не хардкодятся."""

    model_config = SettingsConfigDict(
        env_file=".env", env_file_encoding="utf-8", extra="ignore"
    )

    app_version: str = "1.0.0"
    docs_enabled: bool = True

    database_url: str = "sqlite+aiosqlite:///./data/swadow.db"
    presets_path: str = "../shared/presets.json"
    static_dir: str = "static"

    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"
    trust_proxy: bool = False

    privacy_salt: str = "change-me-in-production"

    telegram_bot_token: str = ""
    telegram_chat_id: str = ""

    @property
    def cors_origins_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]

    @property
    def telegram_enabled(self) -> bool:
        return bool(self.telegram_bot_token and self.telegram_chat_id)


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()