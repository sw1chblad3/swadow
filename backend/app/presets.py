"""Загрузка и строгая валидация единого контент-файла shared/presets.json."""
import json
from functools import lru_cache
from pathlib import Path

from .config import get_settings
from .schemas import PresetsFile


def _resolve_presets_path() -> Path:
    settings = get_settings()
    candidate = Path(settings.presets_path)
    if not candidate.is_absolute():
        backend_root = Path(__file__).resolve().parents[1]
        candidate = (backend_root / candidate).resolve()
    return candidate


@lru_cache(maxsize=1)
def load_presets() -> PresetsFile:
    """Читается один раз за жизнь процесса; невалидный JSON — фатальная ошибка старта."""
    path = _resolve_presets_path()
    with path.open("r", encoding="utf-8") as file:
        raw: object = json.load(file)
    presets = PresetsFile.model_validate(raw)
    for key, config in presets.presets.items():
        if config.id != key:
            raise ValueError(f"Preset id mismatch: key={key!r}, id={config.id!r}")
    return presets