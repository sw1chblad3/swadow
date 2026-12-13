import type { ReactNode } from 'react';

export type PreviewKind =
  | 'saas'
  | 'estate'
  | 'fitness'
  | 'fashion'
  | 'beauty'
  | 'tech'
  | 'consult'
  | 'brand'
  | 'edu'
  | 'cyber'
  | 'editorial'
  | 'luxury';

interface SitePreviewProps {
  kind: PreviewKind;
  className?: string;
}

function Chrome({ url, children, light = false }: { url: string; children: ReactNode; light?: boolean }): JSX.Element {
  return (
    <div
      className={`preview-sheen flex h-full w-full flex-col overflow-hidden rounded-xl border ${
        light ? 'border-black/10 bg-[#f2eee7]' : 'border-white/10 bg-bg-primary'
      }`}
    >
      <div
        className={`flex items-center gap-2 border-b px-3 py-1.5 ${
          light ? 'border-black/10 bg-white/60' : 'border-white/5 bg-bg-secondary/80'
        }`}
      >
        <span className="flex gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 rounded-full bg-accent/70" />
          <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-black/20' : 'bg-white/20'}`} />
          <span className={`h-1.5 w-1.5 rounded-full ${light ? 'bg-black/20' : 'bg-white/20'}`} />
        </span>
        <span className={`flex-1 truncate rounded-full px-2 py-0.5 text-[8px] ${light ? 'bg-black/5 text-black/50' : 'bg-white/5 text-ink-faint'}`}>
          {url}
        </span>
      </div>
      <div className="relative flex-1 overflow-hidden">{children}</div>
    </div>
  );
}

function Pill({ children, ghost = false }: { children: ReactNode; ghost?: boolean }): JSX.Element {
  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[8px] font-bold ${
        ghost ? 'border border-accent/40 text-ink' : 'btn-gradient text-white shadow-glow-sm'
      }`}
    >
      {children}
    </span>
  );
}

function Spark({ id }: { id: string }): JSX.Element {
  return (
    <svg viewBox="0 0 100 32" className="w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`sp-${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FF2A4D" />
          <stop offset="100%" stopColor="#FF5E3A" />
        </linearGradient>
      </defs>
      <path d="M0 28 L18 24 L36 26 L54 14 L72 17 L100 4" fill="none" strokeWidth="2" stroke={`url(#sp-${id})`} />
    </svg>
  );
}

function Body({ kind }: { kind: PreviewKind }): JSX.Element {
  switch (kind) {
    case 'cyber':
      return (
        <div className="preview-cyber relative flex h-full flex-col p-3">
          <div className="media-scan" />
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-[0.3em] text-accent-soft">HUD.SYS</span>
            <span className="flex gap-1 text-[7px] font-bold text-accent">
              <span className="h-1 w-1 animate-pulse rounded-full bg-accent" />
              LIVE FEED
            </span>
          </div>
          <div className="mt-2 flex flex-1 items-end gap-1" aria-hidden="true">
            {[42, 68, 35, 80, 55, 92, 61, 74, 48, 86].map((h, i) => (
              <span
                key={i}
                className={`flex-1 rounded-sm ${i % 3 === 1 ? 'bg-accent/80' : 'bg-accent/30'}`}
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-accent/25 pt-1.5">
            <span className="text-[8px] font-bold tabular-nums text-ink">1 204 соб/сек</span>
            <span className="text-[8px] font-bold tabular-nums text-accent-soft">LAT 12ms</span>
          </div>
          <span className="pointer-events-none absolute left-1 top-1 h-3 w-3 border-l border-t border-accent/70" aria-hidden="true" />
          <span className="pointer-events-none absolute right-1 top-1 h-3 w-3 border-r border-t border-accent/70" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-1 left-1 h-3 w-3 border-b border-l border-accent/70" aria-hidden="true" />
          <span className="pointer-events-none absolute bottom-1 right-1 h-3 w-3 border-b border-r border-accent/70" aria-hidden="true" />
        </div>
      );
    case 'editorial':
      return (
        <div className="preview-editorial flex h-full flex-col p-4">
          <div className="flex items-baseline justify-between border-b border-black/20 pb-1">
            <span className="font-serif text-[11px] font-bold tracking-[0.2em]">THE MONOCLE</span>
            <span className="text-[7px] uppercase tracking-widest text-black/50">Issue 42 · SS26</span>
          </div>
          <p className="mt-3 font-serif text-[16px] font-bold leading-snug text-black/85">
            <span className="float-left mr-1 font-serif text-[26px] leading-none text-[#c40024]">Т</span>
            ипографика, которая дышит: как печатная сетка вернулась в веб
          </p>
          <div className="mt-2 grid flex-1 grid-cols-2 gap-3">
            <p className="text-[7px] leading-relaxed text-black/60">
              Длинные колонки, воздушные поля и ритм кеглей. Читатель остаётся на девять минут — и возвращается завтра.
            </p>
            <p className="text-[7px] leading-relaxed text-black/60">
              Редакция из двенадцати человек публикует материалы без разработчика: CMS построена вокруг сюжетов, а не страниц.
            </p>
          </div>
          <div className="flex items-center justify-between border-t border-black/20 pt-1">
            <span className="text-[7px] uppercase tracking-widest text-black/50">9 min read</span>
            <span className="rounded-full bg-[#c40024] px-2 py-0.5 text-[7px] font-bold text-white">Подписаться</span>
          </div>
        </div>
      );
    case 'luxury':
      return (
        <div className="preview-luxury flex h-full flex-col items-center justify-center p-4 text-center">
          <span className="text-[7px] uppercase tracking-[0.5em] text-[#d8b26e]/80">Manufaktur</span>
          <span className="mt-2 font-serif text-[20px] tracking-[0.3em] text-[#e8d5ae]">AURUM</span>
          <span className="my-3 block h-px w-16 bg-[#d8b26e]/50" aria-hidden="true" />
          <div className="relative h-14 w-14" aria-hidden="true">
            <span className="absolute inset-0 rounded-full border border-[#d8b26e]/60" />
            <span className="absolute inset-2 rounded-full border border-[#d8b26e]/30" />
            <span className="absolute left-1/2 top-1/2 h-4 w-px -translate-x-1/2 -translate-y-full bg-[#e8d5ae]" />
            <span className="absolute left-1/2 top-1/2 h-3 w-px origin-bottom -translate-x-1/2 -translate-y-full rotate-[120deg] bg-[#d8b26e]" />
          </div>
          <p className="mt-3 text-[7px] uppercase tracking-[0.3em] text-[#d8b26e]/70">Calibre 3120 · 41 mm</p>
          <span className="mt-2 rounded-full border border-[#d8b26e]/50 px-3 py-1 text-[7px] font-bold uppercase tracking-widest text-[#e8d5ae]">
            Private view
          </span>
        </div>
      );
    case 'saas':
      return (
        <div className="mesh-vivid flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">NEBULA</span>
            <span className="flex gap-2 text-[7px] uppercase tracking-widest text-ink-faint">
              <span>Продукт</span><span>Цены</span><span>Войти</span>
            </span>
          </div>
          <div className="mt-3 flex flex-1 items-center gap-3">
            <div className="flex-1">
              <p className="text-[13px] font-extrabold leading-tight text-ink">
                Данные, которые <span className="shimmer-text">работают</span>
              </p>
              <p className="mt-1 text-[8px] text-ink-muted">Аналитика в реальном времени для вашей команды.</p>
              <div className="mt-2 flex gap-1.5"><Pill>Начать триал</Pill><Pill ghost>Демо</Pill></div>
            </div>
            <div className="glass w-24 shrink-0 rounded-lg p-2">
              <p className="text-[7px] uppercase tracking-widest text-ink-faint">MRR</p>
              <p className="text-[12px] font-extrabold text-accent-soft">+46%</p>
              <Spark id="saas" />
            </div>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {['Дашборды', 'Алерты', 'API'].map((t) => (
              <span key={t} className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[7px] text-ink-muted">{t}</span>
            ))}
          </div>
        </div>
      );
    case 'estate':
      return (
        <div className="flex h-full flex-col bg-bg-primary p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">ATLAS</span>
            <Pill ghost>Квартиры</Pill>
          </div>
          <div className="relative mt-2 flex-1 overflow-hidden rounded-lg">
            <div className="mesh-vivid absolute inset-0" />
            <div className="absolute bottom-2 left-2 right-2 flex items-end justify-between">
              <div>
                <p className="text-[12px] font-extrabold text-ink">Квартал у реки</p>
                <p className="text-[8px] text-ink-muted">от 12.4 млн ₽ · сдача 2027</p>
              </div>
              <Pill>Шахматка</Pill>
            </div>
            <div className="absolute right-3 top-3 flex items-end gap-1" aria-hidden="true">
              {[28, 44, 36, 56].map((h, i) => (
                <span key={i} className="w-3 rounded-t-sm bg-white/15" style={{ height: h }} />
              ))}
            </div>
          </div>
          <div className="mt-2 flex gap-1.5">
            {['1к', '2к', '3к', 'Пентхаус'].map((t) => (
              <span key={t} className="rounded-md border border-accent/30 px-2 py-0.5 text-[7px] text-accent-soft">{t}</span>
            ))}
          </div>
        </div>
      );
    case 'fitness':
      return (
        <div className="mesh-vivid flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">PULSE</span>
            <span className="text-[7px] uppercase tracking-widest text-ink-faint">Тренировки · Питание</span>
          </div>
          <p className="mt-3 text-[14px] font-extrabold leading-tight text-ink">
            Твой ритм. <span className="shimmer-text">Твой результат.</span>
          </p>
          <div className="mt-2 flex flex-1 items-end gap-1.5" aria-hidden="true">
            {[35, 55, 42, 70, 60, 88, 76].map((h, i) => (
              <span key={i} className="viz-bar flex-1" style={{ height: `${h}%`, animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[8px] text-ink-muted">CVR 5.1% · отказы −27%</span>
            <Pill>Начать</Pill>
          </div>
        </div>
      );
    case 'fashion':
      return (
        <div className="flex h-full flex-col bg-bg-primary p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">NOIR DROP</span>
            <span className="chip !px-2 !py-0.5 !text-[7px]">LIVE · 00:47:12</span>
          </div>
          <div className="mt-2 grid flex-1 grid-cols-3 gap-1.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="relative overflow-hidden rounded-lg border border-white/10 bg-bg-secondary">
                <div className="mesh-vivid absolute inset-0 opacity-70" />
                <span className="absolute bottom-1 left-1 text-[7px] font-bold text-ink">
                  {['AIR-01', 'AIR-02', 'AIR-03'][i]}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[8px] text-ink-muted">Осталось 14 пар</span>
            <Pill>В очередь</Pill>
          </div>
        </div>
      );
    case 'beauty':
      return (
        <div className="mesh-vivid flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">AURA</span>
            <Pill ghost>Подписка</Pill>
          </div>
          <div className="mt-2 flex flex-1 items-center gap-3">
            <div className="relative h-16 w-12 shrink-0 rounded-full border border-accent/40 bg-bg-secondary">
              <span className="absolute inset-x-2 top-2 h-2 rounded-full bg-accent/50" />
            </div>
            <div className="flex-1">
              <p className="text-[12px] font-extrabold leading-tight text-ink">
                Уход, <span className="shimmer-text">подобранный вам</span>
              </p>
              <div className="mt-1.5 flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <span key={s} className={`h-1 flex-1 rounded-full ${s <= 3 ? 'bg-accent' : 'bg-white/15'}`} />
                ))}
              </div>
              <p className="mt-1 text-[7px] text-ink-faint">Квиз · шаг 3 из 5</p>
            </div>
          </div>
          <div className="mt-2 flex justify-end"><Pill>Подобрать</Pill></div>
        </div>
      );
    case 'tech':
      return (
        <div className="flex h-full flex-col bg-bg-primary p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">VOLT</span>
            <span className="text-[7px] uppercase tracking-widest text-ink-faint">Конфигуратор</span>
          </div>
          <div className="mt-2 flex flex-1 gap-2">
            <div className="mesh-vivid relative flex-1 rounded-lg border border-white/10">
              <span className="absolute left-2 top-2 text-[7px] text-ink-muted">360°</span>
              <span className="absolute inset-0 m-auto h-8 w-8 rounded-full border-2 border-accent/60" />
            </div>
            <div className="flex w-20 flex-col gap-1.5">
              {['Камера', 'Звук', 'Свет'].map((t, i) => (
                <span key={t} className={`rounded-md border px-2 py-1 text-[7px] ${i === 0 ? 'border-accent bg-accent/15 text-ink' : 'border-white/10 text-ink-muted'}`}>{t}</span>
              ))}
              <span className="mt-auto text-[9px] font-extrabold text-accent-soft">84 900 ₽</span>
            </div>
          </div>
          <div className="mt-2 flex justify-end"><Pill>Собрать сетап</Pill></div>
        </div>
      );
    case 'consult':
      return (
        <div className="mesh-vivid flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">FINTECH AUDIT</span>
            <Pill ghost>CJM</Pill>
          </div>
          <p className="mt-2 text-[12px] font-extrabold leading-tight text-ink">
            Онбординг без <span className="shimmer-text">потерь</span>
          </p>
          <div className="mt-2 flex flex-1 items-center gap-2">
            <div className="glass flex-1 rounded-lg p-2">
              <p className="text-[7px] uppercase tracking-widest text-ink-faint">Дропы</p>
              <p className="text-[12px] font-extrabold text-accent-soft">−35%</p>
            </div>
            <div className="glass flex-1 rounded-lg p-2">
              <p className="text-[7px] uppercase tracking-widest text-ink-faint">Активация</p>
              <p className="text-[12px] font-extrabold text-ink">+22%</p>
              <Spark id="consult" />
            </div>
          </div>
          <div className="mt-2 flex justify-end"><Pill>Разбор воронки</Pill></div>
        </div>
      );
    case 'brand':
      return (
        <div className="flex h-full flex-col bg-bg-primary p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">REBRAND</span>
            <span className="text-[7px] uppercase tracking-widest text-ink-faint">До → После</span>
          </div>
          <div className="mt-2 grid flex-1 grid-cols-2 gap-1.5">
            <div className="rounded-lg border border-white/10 bg-neutral-800 p-2">
              <p className="font-serif text-[9px] text-neutral-400">Старый бренд</p>
              <div className="mt-1 h-1.5 w-3/4 bg-neutral-600" />
              <div className="mt-1 h-1.5 w-1/2 bg-neutral-600" />
            </div>
            <div className="mesh-vivid rounded-lg border border-accent/40 p-2">
              <p className="text-[9px] font-extrabold text-ink">Новый бренд</p>
              <p className="shimmer-text text-[10px] font-extrabold">×2.4 лидов</p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[8px] text-ink-muted">Дизайн-система · 120 инженеров</span>
            <Pill>Кейс</Pill>
          </div>
        </div>
      );
    case 'edu':
      return (
        <div className="mesh-vivid flex h-full flex-col p-3">
          <div className="flex items-center justify-between">
            <span className="text-[9px] font-extrabold tracking-widest text-ink">PRODUCT COURSE</span>
            <span className="chip !px-2 !py-0.5 !text-[7px]">Поток #4</span>
          </div>
          <p className="mt-2 text-[13px] font-extrabold leading-tight text-ink">
            Стань <span className="shimmer-text">продактом</span> за 8 недель
          </p>
          <div className="mt-2 flex flex-1 items-center gap-2">
            <div className="glass flex-1 rounded-lg p-2">
              <p className="text-[7px] uppercase tracking-widest text-ink-faint">Студентов</p>
              <p className="text-[12px] font-extrabold text-ink">214</p>
            </div>
            <div className="glass flex-1 rounded-lg p-2">
              <p className="text-[7px] uppercase tracking-widest text-ink-faint">Вебинар CVR</p>
              <p className="text-[12px] font-extrabold text-accent-soft">9.7%</p>
            </div>
          </div>
          <div className="mt-2 flex justify-end"><Pill>Записаться</Pill></div>
        </div>
      );
  }
}

const URLS: Record<PreviewKind, string> = {
  saas: 'nebula.app',
  estate: 'atlas-dev.ru',
  fitness: 'pulse.fit',
  fashion: 'noir.drop',
  beauty: 'aura.beauty',
  tech: 'volt.tech',
  consult: 'siqre.dev/audit',
  brand: 'siqre.dev/rebrand',
  edu: 'course.siqre.dev',
  cyber: 'quant.terminal',
  editorial: 'monocle.press',
  luxury: 'aurum.house',
};

/** Мини-превью сайта кейса: живой макет в фирменной палитре, без внешних картинок. */
export function SitePreview({ kind, className }: SitePreviewProps): JSX.Element {
  const light = kind === 'editorial';
  return (
    <div className={className} aria-hidden="true">
      <Chrome url={URLS[kind]} light={light}>
        <Body kind={kind} />
      </Chrome>
    </div>
  );
}