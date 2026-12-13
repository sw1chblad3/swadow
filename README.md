# 🩸 swadow — White-Label Showreel Engine

Флагманский сайт-витрина уровня Awwwards и одновременно **белый шаблон** для любого клиента.
Разработчик: **siqre**. Стек: **Python 3.12 (FastAPI)** × **TypeScript strict (React 18 + Vite)**.

## Что внутри

- **Black & Crimson Luxury**: обсидиан `#050505`, алый неон `#FF002B`, glassmorphism 2.0, анимированный grain.
- **WebGL-шейдер** «кровавая аврора» на хиро (чистый GLSL, DPR-aware, пауза вне экрана, fallback-градиент).
- **GSAP ScrollTrigger + Lenis**: горизонтальная pin-галерея кейсов, scrub-таймлайн, шёлковый скролл.
- **Кинетическая типографика**, marquee с реакцией на скролл, магнитный курсор, spotlight-карточки.
- **Саунд-дизайн** на Web Audio API (синтез, без единого mp3), кнопка звука в шапке.
- **Прелоадер** со счётчиком и шторками; **Demo-панель**: 3 пресета (Агентство / Продукт / Эксперт) переключают контент, палитру и цены вживую.
- **Медиа-слоты**: чертёжная алая сетка, `[ SLOT 01 // 1920×1080 // MEDIA ]`, drag&drop фото, вставка URL, параллакс.
- **Калькулятор сметы** → префилл в форму заявки → **SQLite/PostgreSQL + опциональный Telegram**.
- **Безопасность**: rate-limit (5 заявок/мин + глобальный), honeypot, санитизация, солёный хеш IP, CORS, CSP, non-root Docker.
- **Отказоустойчивость**: Error Boundaries на каждую секцию, тосты, защита от двойной отправки, **полный fallback без бэкенда** (идеально для GitHub Pages).
- **A11y**: skip-link, aria-атрибуты, focus-trap в модалке, клавиатурный слайдер, `prefers-reduced-motion`.

---

## 🚀 Быстрый старт (Windows / PowerShell, два терминала)

### Терминал 1 — бэкенд

```powershell
cd C:\Projects\swadow\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item ..\.env.example .env
uvicorn app.main:app --reload --port 8000