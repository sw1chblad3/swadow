import { AnimatePresence, motion } from 'framer-motion';
import { Check, Rocket, ShoppingBag, SlidersHorizontal, UserRound, X } from 'lucide-react';
import { useState } from 'react';
import { PRESET_META } from '../../config/siteConfig';
import { useSound } from '../../state/SoundContext';
import { useScroll } from '../../state/ScrollContext';
import { useConfig } from '../../state/ConfigContext';
import { useToast } from '../../state/ToastContext';
import type { PresetId } from '../../types/site';

const PRESET_ICONS: Record<PresetId, JSX.Element> = {
  agency: <Rocket size={18} aria-hidden="true" />,
  product: <ShoppingBag size={18} aria-hidden="true" />,
  expert: <UserRound size={18} aria-hidden="true" />,
};

/** Плавающая панель White-Label Engine: живое переключение ниши, контента и палитры. */
export function DemoPanel(): JSX.Element {
  const { presetId, setPreset, source, loading } = useConfig();
  const { push } = useToast();
  const { play } = useSound();
  const { scrollTo } = useScroll();
  const [open, setOpen] = useState<boolean>(() => window.innerWidth >= 768);

  const switchPreset = (id: PresetId, label: string): void => {
    if (id === presetId) return;
    setPreset(id);
    scrollTo(0, true);
    play('click');
    push('info', `Пресет «${label}» активен`, 'Контент, палитра и смета переключены мгновенно — один JSON.');
  };

  return (
    <div className="fixed bottom-5 left-5 z-40">
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="glass w-[300px] max-w-[calc(100vw-2.5rem)] rounded-2xl p-4 shadow-glow-sm"
            role="region"
            aria-label="Панель демонстрации white-label режимов"
          >
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-accent-soft">
                White-Label Engine
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-ink-faint transition-colors hover:text-ink"
                aria-label="Свернуть демо-панель"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  loading ? 'animate-pulse bg-ink-faint' : source === 'api' ? 'bg-accent' : 'bg-ink-muted'
                }`}
                aria-hidden="true"
              />
              {loading ? 'Sync…' : source === 'api' ? 'API // Live' : 'Fallback // Local'}
            </div>
            <div className="flex flex-col gap-2">
              {PRESET_META.map((preset) => {
                const active = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => switchPreset(preset.id, preset.label)}
                    aria-pressed={active}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all duration-300 ${
                      active
                        ? 'border-accent bg-accent/10 shadow-glow-sm'
                        : 'border-white/10 hover:border-accent/40 hover:bg-accent/5'
                    }`}
                  >
                    <span className={active ? 'text-accent-soft' : 'text-ink-faint'}>
                      {PRESET_ICONS[preset.id]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-ink">{preset.label}</span>
                      <span className="mt-0.5 block text-[11px] leading-snug text-ink-faint">
                        {preset.description}
                      </span>
                    </span>
                    {active && <Check size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
              Так шаблон подстраивается под нишу клиента: один конфиг — новый бренд.
            </p>
          </motion.div>
        ) : (
          <motion.button
            key="fab"
            type="button"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.25 }}
            onClick={() => setOpen(true)}
            className="glass relative flex items-center gap-2 rounded-full border-accent/40 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.24em] text-accent-soft shadow-glow-sm"
            aria-label="Открыть демо-панель переключения пресетов"
          >
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 animate-ping rounded-full bg-accent" aria-hidden="true" />
            <SlidersHorizontal size={14} aria-hidden="true" />
            Demo
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}