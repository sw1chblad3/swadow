import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MagneticButton } from '../components/fx/MagneticButton';
import { MediaSlot } from '../components/fx/MediaSlot';
import { ShimmerText } from '../components/fx/ShimmerText';
import { SitePreview, type PreviewKind } from '../components/fx/SitePreview';
import { SpotlightCard } from '../components/fx/SpotlightCard';
import { SectionHead } from '../components/ui/SectionHead';
import { gsap } from '../lib/gsap';
import { useConfig } from '../state/ConfigContext';
import { useScroll } from '../state/ScrollContext';
import type { CaseStudy } from '../types/site';

const PREVIEW_BY_ID: Record<string, PreviewKind> = {
  nebula: 'saas',
  atlas: 'estate',
  pulse: 'fitness',
  quant: 'cyber',
  monocle: 'editorial',
  aurum: 'luxury',
  'noir-drop': 'fashion',
  aura: 'beauty',
  volt: 'tech',
  neon: 'cyber',
  lookbook: 'editorial',
  'aurum-p': 'luxury',
  fintech: 'consult',
  rebrand: 'brand',
  course: 'edu',
  'hud-int': 'cyber',
  columns: 'editorial',
  mastermind: 'luxury',
};

/** Горизонтальная галерея: симметрия, pin-скролл при переполнении, модалка кейса. */
export function Showcase(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo, lock, unlock } = useScroll();
  const cases = config.showcase.cases;
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<CaseStudy | null>(null);
  const [centered, setCentered] = useState(true);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return;
    const measure = (): void => {
      setCentered(track.scrollWidth <= section.clientWidth - 8);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(section);
    ro.observe(track);
    return () => ro.disconnect();
  }, [cases]);

  useEffect(() => {
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track || centered) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = (): number => Math.max(0, track.scrollWidth - section.clientWidth);
      if (distance() < 1) return;
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${distance()}`,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const bar = progressRef.current;
            if (bar) bar.style.transform = `scaleX(${self.progress})`;
          },
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });
    return () => mm.revert();
  }, [cases, centered]);

  useEffect(() => {
    if (!active) return;
    lock();
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        setActive(null);
        return;
      }
      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href],button:not([disabled]),input,textarea,select,[tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      unlock();
      previous?.focus();
    };
  }, [active, lock, unlock]);

  return (
    <section
      ref={sectionRef}
      id="cases"
      className={`relative overflow-hidden max-md:snap-x max-md:snap-mandatory max-md:overflow-x-auto md:flex md:h-screen md:flex-col md:justify-center ${
        centered ? 'md:overflow-visible' : ''
      }`}
      aria-labelledby="cases-title"
    >
      <div className="section-shell !pb-0 !pt-24 text-center md:!py-0 md:pb-0">
        <SectionHead kicker="// Портфолио" title={config.showcase.title} subtitle={config.showcase.subtitle} align="center" />
      </div>

      <div
        ref={trackRef}
        className={`mt-16 flex w-max items-stretch gap-6 pb-16 will-change-transform md:mt-20 md:pb-0 ${
          centered ? 'mx-auto px-5' : 'px-[max(24px,calc((100vw-460px)/2))]'
        }`}
      >
        {cases.map((caseItem, index) => (
          <SpotlightCard
            key={caseItem.id}
            role="button"
            tabIndex={0}
            aria-label={`Открыть разбор кейса: ${caseItem.title}`}
            className="flex w-[min(82vw,460px)] shrink-0 cursor-pointer flex-col gap-5 p-5 transition-transform duration-300 hover:-translate-y-1 max-md:snap-center"
            onClick={() => setActive(caseItem)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                setActive(caseItem);
              }
            }}
          >
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
              <span className="text-accent-soft">{String(index + 1).padStart(2, '0')}</span>
              <span>{caseItem.year}</span>
            </div>
            <SitePreview kind={PREVIEW_BY_ID[caseItem.id] ?? 'saas'} className="aspect-[16/10] w-full" />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent-soft">{caseItem.category}</p>
              <h3 className="mt-2 font-display text-xl font-bold text-ink">{caseItem.title}</h3>
              <p className="mt-2 line-clamp-2 text-sm text-ink-muted">{caseItem.summary}</p>
            </div>
            <div className="mt-auto flex flex-wrap gap-2">
              {caseItem.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-white/10 px-3 py-1 text-[11px] text-ink-muted">
                  {tag}
                </span>
              ))}
            </div>
          </SpotlightCard>
        ))}
      </div>

      {!centered && (
        <div className="mx-auto mb-10 mt-12 hidden h-px w-full max-w-3xl bg-white/10 md:block" aria-hidden="true">
          <div ref={progressRef} className="progress-gradient h-full origin-left scale-x-0 shadow-glow-sm" />
        </div>
      )}

      <AnimatePresence>
        {active && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 bg-black/75 backdrop-blur-sm"
              onClick={() => setActive(null)}
              aria-hidden="true"
            />
            <motion.div
              ref={panelRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="case-modal-title"
              initial={{ opacity: 0, y: 48, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 48, scale: 0.97 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="glass relative max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 md:p-10"
            >
              <button
                ref={closeRef}
                type="button"
                onClick={() => setActive(null)}
                className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/15 text-ink transition-colors hover:border-accent hover:text-accent-soft"
                aria-label="Закрыть разбор кейса"
              >
                <X size={16} aria-hidden="true" />
              </button>
              <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent-soft">
                {active.category} · {active.year}
              </p>
              <ShimmerText as="h3" text={active.title} className="mt-3 block pr-12 font-display text-2xl font-extrabold md:text-3xl" />
              <SitePreview kind={PREVIEW_BY_ID[active.id] ?? 'saas'} className="mt-6 aspect-[16/9] w-full" />
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">
                Живой скриншот клиента можно перетащить сюда:
              </p>
              <MediaSlot slot={active.media} className="mt-2 aspect-[16/6] w-full" />
              <p className="mt-6 text-base leading-relaxed text-ink-muted">{active.summary}</p>
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-ink-faint">Задача</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{active.challenge}</p>
                </div>
                <div className="rounded-2xl border border-accent/25 bg-accent/5 p-5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-accent-soft">Решение</p>
                  <p className="mt-3 text-sm leading-relaxed text-ink-muted">{active.solution}</p>
                </div>
              </div>
              <ul className="mt-8 flex flex-col gap-3">
                {active.results.map((result) => (
                  <li key={result} className="flex items-center gap-3 text-sm text-ink">
                    <Check size={16} className="shrink-0 text-accent" aria-hidden="true" />
                    {result}
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-2">
                  {active.tags.map((tag) => (
                    <span key={tag} className="chip">{tag}</span>
                  ))}
                </div>
                <MagneticButton
                  onClick={() => {
                    setActive(null);
                    scrollTo('#contact');
                  }}
                >
                  Хочу так же
                  <ArrowRight size={15} aria-hidden="true" />
                </MagneticButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}