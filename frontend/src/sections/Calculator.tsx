import { ArrowRight, Check, Clock, Minus, Plus } from 'lucide-react';
import { useMemo, useState, type CSSProperties } from 'react';
import { useAnimatedNumber } from '../components/fx/Counter';
import { MagneticButton } from '../components/fx/MagneticButton';
import { SectionHead } from '../components/ui/SectionHead';
import { clamp, formatMoney, pluralDays } from '../lib/format';
import { useConfig } from '../state/ConfigContext';
import { useSound } from '../state/SoundContext';
import type { Quote } from '../types/site';

interface CalculatorProps {
  onQuote: (quote: Quote) => void;
}

/** Интерактивная смета: ползунок + степперы, глубина проекта, опции, мгновенный пересчёт. */
export function Calculator({ onQuote }: CalculatorProps): JSX.Element {
  const { config } = useConfig();
  const { play } = useSound();
  const calc = config.calculator;

  const [pages, setPages] = useState(calc.pagesDefault);
  const [complexityId, setComplexityId] = useState(calc.complexity[0].id);
  const [selected, setSelected] = useState<string[]>([]);

  const complexity = calc.complexity.find((item) => item.id === complexityId) ?? calc.complexity[0];

  const { price, days, optionsPrice } = useMemo(() => {
    const chosen = calc.options.filter((option) => selected.includes(option.id));
    const optPrice = chosen.reduce((sum, option) => sum + option.price, 0);
    const optDays = chosen.reduce((sum, option) => sum + option.days, 0);
    const rawPrice = (calc.base + pages * calc.perPage) * complexity.multiplier + optPrice;
    const rawDays = (calc.baseDays + pages * calc.perPageDays) * complexity.multiplier + optDays;
    return {
      price: Math.round(rawPrice / 1000) * 1000,
      days: Math.max(1, Math.ceil(rawDays)),
      optionsPrice: optPrice,
    };
  }, [calc, pages, complexity, selected]);

  const animatedPrice = useAnimatedNumber(price);
  const animatedDays = useAnimatedNumber(days, 420);

  const toggleOption = (id: string): void => {
    play('click');
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const stepPages = (delta: number): void => {
    play('click');
    setPages((prev) => clamp(prev + delta, calc.pagesMin, calc.pagesMax));
  };

  const fillPercent = ((pages - calc.pagesMin) / (calc.pagesMax - calc.pagesMin)) * 100;

  return (
    <section id="calculator" className="section-shell" aria-labelledby="calc-title">
      <SectionHead kicker="// Калькулятор" title={calc.title} subtitle={calc.subtitle} />

      <div className="mt-14 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="glass flex flex-col gap-9 rounded-3xl p-6 md:p-9">
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="calc-pages" className="text-sm font-semibold text-ink">Страниц / экранов</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => stepPages(-1)}
                  disabled={pages <= calc.pagesMin}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-ink transition-colors hover:border-accent hover:text-accent-soft disabled:opacity-40"
                  aria-label="Меньше страниц"
                >
                  <Minus size={14} aria-hidden="true" />
                </button>
                <output htmlFor="calc-pages" className="w-10 text-center font-sans text-2xl font-extrabold tabular-nums text-accent-soft">
                  {pages}
                </output>
                <button
                  type="button"
                  onClick={() => stepPages(1)}
                  disabled={pages >= calc.pagesMax}
                  className="grid h-8 w-8 place-items-center rounded-full border border-white/15 text-ink transition-colors hover:border-accent hover:text-accent-soft disabled:opacity-40"
                  aria-label="Больше страниц"
                >
                  <Plus size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
            <input
              id="calc-pages"
              type="range"
              min={calc.pagesMin}
              max={calc.pagesMax}
              value={pages}
              onChange={(event) => setPages(Number(event.target.value))}
              className="range-accent mt-4"
              style={{ '--range-fill': `${fillPercent}%` } as CSSProperties}
            />
            <div className="mt-2 flex justify-between text-[10px] font-semibold text-ink-faint">
              <span>{calc.pagesMin}</span>
              <span>{calc.pagesMax}</span>
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">Глубина проекта</p>
            <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Глубина проекта">
              {calc.complexity.map((item) => {
                const active = item.id === complexityId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setComplexityId(item.id);
                      play('click');
                    }}
                    className={`rounded-xl border px-3 py-3 text-xs font-semibold transition-all duration-300 md:text-sm ${
                      active
                        ? 'border-accent bg-accent/15 text-ink shadow-glow-sm'
                        : 'border-white/10 text-ink-muted hover:border-accent/40'
                    }`}
                  >
                    {item.label}
                    <span className="mt-1 block text-[10px] font-semibold text-ink-faint">×{item.multiplier}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">Опции</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {calc.options.map((option) => {
                const active = selected.includes(option.id);
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleOption(option.id)}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all duration-300 ${
                      active ? 'border-accent bg-accent/10' : 'border-white/10 hover:border-accent/40'
                    }`}
                  >
                    <span
                      className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border transition-colors ${
                        active ? 'border-accent bg-accent text-white' : 'border-white/25 text-transparent'
                      }`}
                      aria-hidden="true"
                    >
                      <Check size={12} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-ink">{option.label}</span>
                      <span className="mt-0.5 block text-[10px] font-semibold text-ink-faint">
                        +{formatMoney(option.price, calc.currency)}
                        {option.days > 0 && ` · +${option.days} ${pluralDays(option.days)}`}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="glass glass-flow sticky top-28 flex flex-col rounded-3xl border-accent/30 p-6 shadow-glow md:p-9">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-accent-soft">Ваша смета</p>
          <p className="mt-5 font-sans text-4xl font-extrabold tabular-nums text-ink md:text-5xl">
            {formatMoney(animatedPrice, calc.currency)}
          </p>
          <p className="mt-3 flex items-center gap-2 text-sm text-ink-muted">
            <Clock size={15} className="text-accent" aria-hidden="true" />
            ≈ {Math.round(animatedDays)} {pluralDays(animatedDays)} до релиза
          </p>
          <div className="mt-7 flex flex-col gap-2.5 border-t border-white/10 pt-6 text-xs text-ink-muted">
            <p className="flex justify-between">
              <span>База ({complexity.label.toLowerCase()})</span>
              <span className="font-semibold tabular-nums">{formatMoney(calc.base * complexity.multiplier, calc.currency)}</span>
            </p>
            <p className="flex justify-between">
              <span>Страницы: {pages} × {formatMoney(calc.perPage, calc.currency)}</span>
              <span className="font-semibold tabular-nums">{formatMoney(pages * calc.perPage * complexity.multiplier, calc.currency)}</span>
            </p>
            <p className="flex justify-between">
              <span>Опции: {selected.length}</span>
              <span className="font-semibold tabular-nums">{formatMoney(optionsPrice, calc.currency)}</span>
            </p>
          </div>
          <MagneticButton className="mt-8 w-full" onClick={() => onQuote({ price, days })}>
            Зафиксировать смету
            <ArrowRight size={15} aria-hidden="true" />
          </MagneticButton>
          <p className="mt-4 text-center text-[11px] leading-relaxed text-ink-faint">
            Ориентировочная вилка. Финальная смета — после бесплатного брифа.
          </p>
        </div>
      </div>
    </section>
  );
}