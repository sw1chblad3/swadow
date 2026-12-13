"""Pydantic v2 схемы — зеркальный контракт с frontend/src/types/site.ts."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from pydantic.alias_generators import to_camel

from .security import sanitize_text

PresetId = Literal["agency", "product", "expert"]
HexColor = str


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class MediaSlot(CamelModel):
    id: str = Field(min_length=1, max_length=64)
    label: str = Field(min_length=1, max_length=64)
    resolution: str = Field(min_length=1, max_length=32)
    alt: str = Field(min_length=1, max_length=200)
    src: str | None = Field(default=None, max_length=2000)


class Theme(CamelModel):
    bg_primary: HexColor = Field(pattern=r"^#[0-9a-fA-F]{6}$")
    bg_secondary: HexColor = Field(pattern=r"^#[0-9a-fA-F]{6}$")
    accent_primary: HexColor = Field(pattern=r"^#[0-9a-fA-F]{6}$")
    accent_soft: HexColor = Field(pattern=r"^#[0-9a-fA-F]{6}$")
    accent_deep: HexColor = Field(pattern=r"^#[0-9a-fA-F]{6}$")


class Meta(CamelModel):
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(min_length=1, max_length=300)


class Brand(CamelModel):
    name: str = Field(min_length=1, max_length=32)
    developer: str = Field(min_length=1, max_length=32)
    tagline: str = Field(min_length=1, max_length=120)


class NavItem(CamelModel):
    label: str = Field(min_length=1, max_length=32)
    href: str = Field(pattern=r"^#[a-z-]+$")


class Hero(CamelModel):
    badge: str = Field(min_length=1, max_length=120)
    title_lines: list[str] = Field(min_length=2, max_length=3)
    accent_line: int = Field(ge=0, le=2)
    subtitle: str = Field(min_length=1, max_length=400)
    cta_primary: str = Field(min_length=1, max_length=40)
    cta_secondary: str = Field(min_length=1, max_length=40)
    chips: list[str] = Field(min_length=3, max_length=3)
    media: MediaSlot


class Marquee(CamelModel):
    items: list[str] = Field(min_length=6, max_length=16)


class BentoMetric(CamelModel):
    value: str = Field(min_length=1, max_length=24)
    label: str = Field(min_length=1, max_length=48)


class BentoItem(CamelModel):
    id: str = Field(min_length=1, max_length=32)
    title: str = Field(min_length=1, max_length=80)
    text: str = Field(min_length=1, max_length=240)
    viz: Literal["spark", "pulse", "bars", "orbit", "grid", "none"]
    metric: BentoMetric | None = None


class Bento(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(min_length=1, max_length=200)
    items: list[BentoItem] = Field(min_length=6, max_length=6)


class CaseStudy(CamelModel):
    id: str = Field(min_length=1, max_length=32)
    title: str = Field(min_length=1, max_length=100)
    category: str = Field(min_length=1, max_length=48)
    year: str = Field(min_length=4, max_length=4)
    tags: list[str] = Field(min_length=2, max_length=4)
    summary: str = Field(min_length=1, max_length=300)
    challenge: str = Field(min_length=1, max_length=300)
    solution: str = Field(min_length=1, max_length=300)
    results: list[str] = Field(min_length=2, max_length=4)
    media: MediaSlot


class Showcase(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(min_length=1, max_length=200)
    cases: list[CaseStudy] = Field(min_length=3, max_length=6)


class Compare(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(min_length=1, max_length=200)
    before_label: str = Field(min_length=1, max_length=32)
    after_label: str = Field(min_length=1, max_length=32)
    before_title: str = Field(min_length=1, max_length=64)
    after_title: str = Field(min_length=1, max_length=64)
    before_points: list[str] = Field(min_length=4, max_length=4)
    after_points: list[str] = Field(min_length=4, max_length=4)


class Metric(CamelModel):
    id: str = Field(min_length=1, max_length=32)
    label: str = Field(min_length=1, max_length=80)
    value: float
    prefix: str = Field(max_length=8)
    suffix: str = Field(max_length=8)
    decimals: int = Field(ge=0, le=2)


class Metrics(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    items: list[Metric] = Field(min_length=4, max_length=4)


class CalcOption(CamelModel):
    id: str = Field(min_length=1, max_length=32)
    label: str = Field(min_length=1, max_length=64)
    price: int = Field(ge=0)
    days: int = Field(ge=0)


class CalcComplexity(CamelModel):
    id: str = Field(min_length=1, max_length=32)
    label: str = Field(min_length=1, max_length=40)
    multiplier: float = Field(ge=0.5, le=3.0)


class Calculator(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(min_length=1, max_length=200)
    currency: str = Field(min_length=3, max_length=3)
    base: int = Field(ge=0)
    base_days: int = Field(ge=1)
    per_page: int = Field(ge=0)
    per_page_days: float = Field(ge=0)
    pages_min: int = Field(ge=1)
    pages_max: int = Field(ge=1)
    pages_default: int = Field(ge=1)
    options: list[CalcOption] = Field(min_length=3, max_length=6)
    complexity: list[CalcComplexity] = Field(min_length=3, max_length=3)


class ProcessStep(CamelModel):
    id: str = Field(min_length=1, max_length=32)
    phase: str = Field(min_length=1, max_length=8)
    title: str = Field(min_length=1, max_length=80)
    text: str = Field(min_length=1, max_length=240)
    duration: str = Field(min_length=1, max_length=24)


class Process(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(min_length=1, max_length=200)
    steps: list[ProcessStep] = Field(min_length=4, max_length=4)


class FaqItem(CamelModel):
    id: str = Field(min_length=1, max_length=32)
    q: str = Field(min_length=1, max_length=160)
    a: str = Field(min_length=1, max_length=500)


class Faq(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    items: list[FaqItem] = Field(min_length=3, max_length=8)


class BotAnswer(CamelModel):
    keys: list[str] = Field(min_length=1, max_length=6)
    text: str = Field(min_length=1, max_length=300)


class Bot(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(min_length=1, max_length=200)
    greeting: str = Field(min_length=1, max_length=300)
    note: str = Field(min_length=1, max_length=200)
    quick_replies: list[str] = Field(min_length=4, max_length=4)
    answers: list[BotAnswer] = Field(min_length=3, max_length=6)
    fallback: str = Field(min_length=1, max_length=300)


class Social(CamelModel):
    label: str = Field(min_length=1, max_length=32)
    url: str = Field(min_length=8, max_length=300)


class Contacts(CamelModel):
    title: str = Field(min_length=1, max_length=80)
    subtitle: str = Field(min_length=1, max_length=200)
    email: EmailStr
    phone: str = Field(min_length=5, max_length=20)
    telegram: str = Field(min_length=8, max_length=200)
    max: str = Field(min_length=8, max_length=300)
    github: str | None = Field(default=None, max_length=200)
    location: str = Field(min_length=1, max_length=80)
    socials: list[Social] = Field(max_length=4)


class Footer(CamelModel):
    note: str = Field(min_length=1, max_length=160)
    legal: str = Field(min_length=1, max_length=120)


class SiteConfig(CamelModel):
    id: PresetId
    meta: Meta
    brand: Brand
    theme: Theme
    nav: list[NavItem] = Field(min_length=4, max_length=6)
    hero: Hero
    marquee: Marquee
    bento: Bento
    showcase: Showcase
    compare: Compare
    metrics: Metrics
    calculator: Calculator
    process: Process
    faq: Faq
    bot: Bot
    contacts: Contacts
    footer: Footer


class PresetsFile(CamelModel):
    version: str = Field(min_length=1, max_length=16)
    presets: dict[PresetId, SiteConfig]


class LeadCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    message: str = Field(min_length=10, max_length=2000)
    company: str | None = Field(default=None, max_length=80)
    budget: str | None = Field(default=None, max_length=60)
    preset: PresetId
    website: str = Field(default="", max_length=200)
    consent: bool

    @field_validator("name", "message", "company", "budget", mode="after")
    @classmethod
    def clean_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        return sanitize_text(value)

    @field_validator("email", mode="after")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("consent", mode="after")
    @classmethod
    def consent_required(cls, value: bool) -> bool:
        if not value:
            raise ValueError("Требуется согласие на обработку данных")
        return value


class LeadResponse(BaseModel):
    ok: Literal[True] = True
    id: int
    message: str


class HealthResponse(BaseModel):
    status: Literal["ok"] = "ok"
    version: str
    database: Literal["ok", "error"]
    presets: int