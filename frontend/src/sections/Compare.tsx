import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from 'react';
import { Reveal } from '../components/fx/Reveal';
import { SectionHead } from '../components/ui/SectionHead';
import { clamp } from '../lib/format';
import { useConfig } from '../state/ConfigContext';

function BeforeMock({ title }: { title: string }): JSX.Element {
  return (
    <div className="flex h-full flex-col bg-[#181818] p-5 font-serif text-neutral-400 md:p-8" aria-hidden="true">
      <div className="border-b border-neutral-700 pb-3">
        <p className="text-lg font-bold text-neutral-300">МОЯ ФИРМА ™</p>
        <p className="mt-1 text-xs underline">Главная | Услуги | Контакты | Гостевая книга</p>
      </div>
      <p className="mt-5 text-xl text-neutral-300">Добро пожаловать на наш сайт!</p>
      <p className="mt-2 max-w-sm text-xs leading-relaxed">
        Мы рады приветствовать вас. Наш сайт находится в разработке. Актуальную информацию уточняйте
        по телефону в рабочее время.
      </p>
      <div className="mt-5 grid max-w-md grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="border border-neutral-700 bg-neutral-800 p-3 text-[10px]">
            Раздел сайта {index + 1}
            <div className="mt-2 h-1.5 w-3/4 bg-neutral-700" />
            <div className="mt-1 h-1.5 w-1/2 bg-neutral-700" />
          </div>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between pt-4 text-[10px] text-neutral-500">
        <span>Счётчик посещений: 001337</span>
        <span>Оптимизировано для 800×600</span>
      </div>
      <span className="sr-only">{title}</span>
    </div>
  );
}

function AfterMock({ title }: { title: string }): JSX.Element {
  return (
    <div className="mesh-vivid relative flex h-full flex-col overflow-hidden p-5 md:p-8" aria-hidden="true">
      <div className="glass relative flex items-center justify-between rounded-full px-4 py-2">
        <span className="flex items-center gap-2 font-display text-xs font-bold text-ink">
          <span className="h-2 w-2 rounded-full bg-accent shadow-glow-sm" />
          FLAGSHIP
        </span>
        <span className="flex gap-3 text-[9px] font-semibold uppercase tracking-widest text-ink-faint">
          <span>Кейсы</span><span>Смета</span><span>Контакт</span>
        </span>
      </div>
      <div className="relative mt-6 flex flex-1 items-center gap-6">
        <div className="flex-1">
          <span className="chip !text-[8px]">60 FPS // WEBGL</span>
          <p className="mt-3 font-display text-2xl font-extrabold leading-tight text-ink md:text-3xl">
            САЙТ, КОТОРЫЙ
            <span className="shimmer-text block">ПРОДАЁТ</span>
          </p>
          <div className="mt-4 flex gap-2">
            <span className="btn-gradient rounded-full px-4 py-1.5 text-[10px] font-bold text-white shadow-glow-sm">
              Обсудить проект
            </span>
            <span className="rounded-full border border-accent/40 px-4 py-1.5 text-[10px] text-ink">Кейсы</span>
          </div>
        </div>
        <div className="glass hidden w-36 shrink-0 rounded-2xl p-3 sm:block">
          <p className="text-[8px] font-semibold uppercase tracking-widest text-ink-faint">Конверсия</p>
          <p className="mt-1 font-display text-xl font-extrabold text-accent-soft">+38%</p>
          <svg viewBox="0 0 100 32" className="mt-2 w-full">
            <defs>
              <linearGradient id="cmp-spark" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#FF2A4D" />
                <stop offset="100%" stopColor="#FF5E3A" />
              </linearGradient>
            </defs>
            <path d="M0 28 L18 24 L36 26 L54 14 L72 17 L100 4" fill="none" strokeWidth="2" stroke="url(#cmp-spark)" />
          </svg>
        </div>
      </div>
      <div className="relative mt-4 flex gap-2">
        {['LIGHTHOUSE 99', 'A11Y AA', 'SEO READY'].map((chip) => (
          <span key={chip} className="rounded-full border border-white/10 px-3 py-1 text-[8px] font-semibold tracking-widest text-ink-muted">
            {chip}
          </span>
        ))}
      </div>
      <span className="sr-only">{title}</span>
    </div>
  );
}

/** «До / После»: пружинный разделитель (rAF-демпфер), градиентная линия, клавиатура. */
export function Compare(): JSX.Element {
  const { config } = useConfig();
  const containerRef = useRef<HTMLDivElement>(null);
  const afterRef = useRef<HTMLDivElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLSpanElement>(null);
  const targetRef = useRef(50);
  const displayRef = useRef(50);
  const draggingRef = useRef(false);
  const rafRef = useRef(0);
  const runningRef = useRef(false);
  const lastRef = useRef(0);
  const ensureLoopRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    const paint = (value: number): void => {
      const after = afterRef.current;
      const divider = dividerRef.current;
      const handle = handleRef.current;
      const badge = badgeRef.current;
      if (after) after.style.clipPath = `inset(0 0 0 ${value}%)`;
      if (divider) divider.style.left = `${value}%`;
      if (handle) {
        handle.style.left = `${value}%`;
        handle.setAttribute('aria-valuenow', String(Math.round(value)));
        handle.setAttribute('aria-valuetext', `${Math.round(value)}% нового сайта`);
      }
      if (badge) badge.textContent = `${Math.round(value)}%`;
    };

    const loop = (now: number): void => {
      if (!runningRef.current) return;
      const dt = Math.min(0.05, (now - lastRef.current) / 1000);
      lastRef.current = now;
      const delta = targetRef.current - displayRef.current;
      if (Math.abs(delta) < 0.05 && !draggingRef.current) {
        displayRef.current = targetRef.current;
        paint(displayRef.current);
        runningRef.current = false;
        return;
      }
      displayRef.current += delta * (1 - Math.exp(-dt * 14));
      paint(displayRef.current);
      rafRef.current = requestAnimationFrame(loop);
    };

    ensureLoopRef.current = () => {
      if (runningRef.current) return;
      runningRef.current = true;
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(loop);
    };
    paint(50);
    return () => {
      runningRef.current = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const setTargetFromClientX = (clientX: number): void => {
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    targetRef.current = clamp(((clientX - rect.left) / rect.width) * 100, 4, 96);
    ensureLoopRef.current();
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>): void => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    setTargetFromClientX(event.clientX);
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>): void => {
    if (draggingRef.current) setTargetFromClientX(event.clientX);
  };
  const onPointerUp = (): void => {
    draggingRef.current = false;
    ensureLoopRef.current();
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      targetRef.current = clamp(targetRef.current - 4, 4, 96);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      targetRef.current = clamp(targetRef.current + 4, 4, 96);
    } else if (event.key === 'Home') {
      event.preventDefault();
      targetRef.current = 4;
    } else if (event.key === 'End') {
      event.preventDefault();
      targetRef.current = 96;
    } else {
      return;
    }
    ensureLoopRef.current();
  };

  return (
    <section id="compare" className="section-shell" aria-labelledby="compare-title">
      <SectionHead kicker="// Сравнение" title={config.compare.title} subtitle={config.compare.subtitle} align="center" />

      <Reveal delay={0.15}>
        <div
          ref={containerRef}
          className="relative mx-auto mt-14 h-[440px] max-w-5xl cursor-ew-resize touch-none select-none overflow-hidden rounded-3xl border border-white/10 md:h-[520px]"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div className="absolute inset-0">
            <BeforeMock title={config.compare.beforeTitle} />
            <span className="absolute left-4 top-4 rounded-full bg-neutral-800 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
              {config.compare.beforeLabel}
            </span>
          </div>
          <div ref={afterRef} className="absolute inset-0" style={{ clipPath: 'inset(0 0 0 50%)' }}>
            <AfterMock title={config.compare.afterTitle} />
            <span className="chip absolute right-4 top-4">{config.compare.afterLabel}</span>
          </div>
          <div ref={dividerRef} className="compare-divider absolute bottom-0 top-0 w-[2px]" style={{ left: '50%' }} aria-hidden="true" />
          <div
            ref={handleRef}
            role="slider"
            tabIndex={0}
            aria-label="Разделитель сравнения: до и после"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={50}
            aria-valuetext="50% нового сайта"
            onKeyDown={onKeyDown}
            className="glass absolute top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full border-accent text-accent-soft shadow-glow"
            style={{ left: '50%' }}
          >
            <span className="flex items-center" aria-hidden="true">
              <ChevronLeft size={14} />
              <ChevronRight size={14} />
            </span>
            <span
              ref={badgeRef}
              className="absolute -top-9 left-1/2 -translate-x-1/2 rounded-full border border-accent/40 bg-bg-primary/90 px-2.5 py-1 text-[10px] font-bold tabular-nums text-accent-soft"
              aria-hidden="true"
            >
              50%
            </span>
          </div>
        </div>
      </Reveal>

      <div className="mx-auto mt-12 grid max-w-5xl gap-8 md:grid-cols-2">
        <Reveal delay={0.1}>
          <p className="font-display text-sm font-bold uppercase tracking-wider text-ink-faint">{config.compare.beforeTitle}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {config.compare.beforePoints.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-ink-faint">
                <X size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.18}>
          <p className="font-display text-sm font-bold uppercase tracking-wider text-accent-soft">{config.compare.afterTitle}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {config.compare.afterPoints.map((point) => (
              <li key={point} className="flex items-start gap-3 text-sm text-ink">
                <Check size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}