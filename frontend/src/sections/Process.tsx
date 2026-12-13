import { AnimatePresence, motion } from 'framer-motion';
import { Bot as BotIcon, ChevronDown, Plus } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MagneticButton } from '../components/fx/MagneticButton';
import { Reveal } from '../components/fx/Reveal';
import { ShimmerText } from '../components/fx/ShimmerText';
import { SectionHead } from '../components/ui/SectionHead';
import { useReducedMotion } from '../hooks/useInteractions';
import { gsap } from '../lib/gsap';
import { useConfig } from '../state/ConfigContext';
import { useScroll } from '../state/ScrollContext';
import { useSound } from '../state/SoundContext';

/** Процесс: sticky-панель фазы + карточки этапов со scrub-линией + премиум-FAQ. */
export function Process(): JSX.Element {
  const { config } = useConfig();
  const { play } = useSound();
  const { scrollTo } = useScroll();
  const reduced = useReducedMotion();
  const steps = config.process.steps;
  const timelineRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [openId, setOpenId] = useState<string | null>(null);

  useLayoutEffect(() => {
    const container = timelineRef.current;
    const line = lineRef.current;
    if (!container || !line) return;
    if (reduced) {
      line.style.transform = 'scaleY(1)';
      return;
    }
    const context = gsap.context(() => {
      gsap.fromTo(
        line,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: { trigger: container, start: 'top 70%', end: 'bottom 55%', scrub: 0.6 },
        },
      );
    }, container);
    return () => context.revert();
  }, [reduced, steps]);

  useEffect(() => {
    const cards = cardRefs.current.filter((el): el is HTMLDivElement => el !== null);
    if (cards.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute('data-step-index'));
            if (!Number.isNaN(idx)) setActiveIdx(idx);
          }
        }
      },
      { rootMargin: '-40% 0px -50% 0px', threshold: 0 },
    );
    cards.forEach((card) => io.observe(card));
    return () => io.disconnect();
  }, [steps]);

  const toggleFaq = (id: string): void => {
    play('click');
    setOpenId((current) => (current === id ? null : id));
  };

  const activeStep = steps[activeIdx] ?? steps[0];

  return (
    <section id="process" className="section-shell" aria-labelledby="process-title">
      <SectionHead kicker="// Процесс" title={config.process.title} subtitle={config.process.subtitle} />

      <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_1.25fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="glass glass-flow relative overflow-hidden rounded-3xl p-8">
            <div className="mesh-vivid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
            <div className="relative">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-ink-faint">Текущая фаза</p>
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeStep.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -18 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <ShimmerText
                    as="div"
                    text={activeStep.phase}
                    glow
                    className="mt-4 block font-display text-7xl font-extrabold md:text-8xl"
                  />
                  <h3 className="mt-4 font-display text-2xl font-bold text-ink">{activeStep.title}</h3>
                  <span className="chip mt-3">{activeStep.duration}</span>
                  <p className="mt-4 text-sm leading-relaxed text-ink-muted">{activeStep.text}</p>
                </motion.div>
              </AnimatePresence>
              <div className="mt-8 flex gap-2" aria-hidden="true">
                {steps.map((step, index) => (
                  <span
                    key={step.id}
                    className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                      index <= activeIdx ? 'progress-gradient shadow-glow-sm' : 'bg-white/10'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div ref={timelineRef} className="relative">
          <span className="absolute bottom-0 left-[11px] top-0 w-px bg-white/10" aria-hidden="true" />
          <div ref={lineRef} className="progress-gradient absolute bottom-0 left-[11px] top-0 w-px origin-top scale-y-0 shadow-glow-sm" aria-hidden="true" />
          <ol className="flex flex-col gap-8">
            {steps.map((step, index) => {
              const isActive = index === activeIdx;
              return (
                <li key={step.id}>
                  <Reveal delay={index * 0.05} className="flex gap-6">
                    <span className="relative z-10 mt-6 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-accent bg-bg-primary">
                      <span className={`h-2 w-2 rounded-full transition-all duration-500 ${isActive ? 'bg-accent shadow-glow-sm' : 'bg-white/25'}`} aria-hidden="true" />
                    </span>
                    <div
                      ref={(el) => {
                        cardRefs.current[index] = el;
                      }}
                      data-step-index={index}
                      className={`flex-1 rounded-2xl border p-6 transition-all duration-500 ${
                        isActive ? 'border-accent/50 bg-accent/5 shadow-glow-sm' : 'border-white/10 bg-bg-secondary/40'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-xs font-bold tracking-[0.3em] text-accent-soft">{step.phase}</span>
                        <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
                        <span className="chip">{step.duration}</span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-ink-muted">{step.text}</p>
                    </div>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="mt-24 grid gap-12 lg:grid-cols-[0.85fr_1.4fr]">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ShimmerText as="h3" text={config.faq.title} className="block font-display text-2xl font-extrabold md:text-3xl" />
          <Reveal delay={0.1}>
            <div className="glass glass-flow mt-6 rounded-2xl p-6">
              <p className="flex items-center gap-2 font-display text-base font-bold text-ink">
                <BotIcon size={16} className="text-accent" aria-hidden="true" />
                Не нашли ответ?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                Спросите бота 24/7 — он знает цены, сроки и стек. Сложное передаст мне лично.
              </p>
              <MagneticButton variant="ghost" className="mt-4 w-full" onClick={() => scrollTo('#bot')}>
                Спросить бота
              </MagneticButton>
            </div>
          </Reveal>
        </div>

        <div className="flex flex-col">
          {config.faq.items.map((item, index) => {
            const open = openId === item.id;
            return (
              <Reveal key={item.id} delay={index * 0.04}>
                <div className="group border-b border-white/10">
                  <button
                    type="button"
                    aria-expanded={open}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => toggleFaq(item.id)}
                    className="flex w-full items-center gap-5 py-6 text-left"
                  >
                    <span
                      className={`w-10 shrink-0 font-display text-lg font-extrabold tabular-nums transition-colors duration-300 ${
                        open ? 'shimmer-text' : 'text-accent/50 group-hover:text-accent'
                      }`}
                    >
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="flex-1 text-base font-semibold text-ink transition-transform duration-300 group-hover:translate-x-1 md:text-lg">
                      {item.q}
                    </span>
                    <motion.span
                      animate={{ rotate: open ? 45 : 0 }}
                      transition={{ duration: 0.3 }}
                      className="shrink-0 text-accent-soft"
                    >
                      <Plus size={18} aria-hidden="true" />
                    </motion.span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        id={`faq-panel-${item.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pb-7 pl-[60px] pr-10 text-sm leading-relaxed text-ink-muted md:text-base">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}