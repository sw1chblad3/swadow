import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowRight } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import { MagneticButton } from '../components/fx/MagneticButton';
import { MediaSlot } from '../components/fx/MediaSlot';
import { Reveal } from '../components/fx/Reveal';
import { ShimmerText } from '../components/fx/ShimmerText';
import { useReducedMotion } from '../hooks/useInteractions';
import { gsap } from '../lib/gsap';
import { useConfig } from '../state/ConfigContext';
import { useScroll } from '../state/ScrollContext';

/** Hero: градиентный оффер, магнитные CTA, парящий медиа-слот. Фон — общий на всю страницу. */
export function Hero(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || reduced) return;
    const context = gsap.context(() => {
      gsap.to('[data-hero-word]', {
        yPercent: 22,
        ease: 'none',
        scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: true },
      });
      gsap.to('[data-hero-float]', { y: -14, duration: 3.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }, section);
    return () => context.revert();
  }, [reduced]);

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative flex min-h-screen items-center overflow-hidden pb-24 pt-32"
      aria-label="Главный экран"
    >
      <div
        data-hero-word
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -bottom-[2vw] flex justify-center"
      >
        <span className="shimmer-text whitespace-nowrap font-display text-[17.5vw] font-extrabold leading-none opacity-[0.12]">
          {config.brand.name}
        </span>
      </div>

      <div className="section-shell relative z-10 grid items-center gap-14 !py-0 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <Reveal delay={0.05} y={16}>
            <span className="chip">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" aria-hidden="true" />
              {config.hero.badge}
            </span>
          </Reveal>
          <h1
            className="mt-7 font-display text-[clamp(2.3rem,5.6vw,4.9rem)] font-extrabold leading-[1.05] tracking-tight text-ink"
            aria-label={config.hero.titleLines.join(' ')}
          >
            {config.hero.titleLines.map((line, index) =>
              index === config.hero.accentLine ? (
                <ShimmerText
                  key={`${line}-${index}`}
                  as="span"
                  text={line}
                  glow
                  delay={0.15 + index * 0.12}
                  className="block"
                />
              ) : (
                <span key={`${line}-${index}`} className="block overflow-hidden" aria-hidden="true">
                  <motion.span
                    className="block"
                    initial={reduced ? { opacity: 0 } : { opacity: 0, y: '0.6em' }}
                    whileInView={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.9, delay: 0.15 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {line}
                  </motion.span>
                </span>
              ),
            )}
          </h1>
          <Reveal delay={0.55}>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-ink-muted md:text-lg">
              {config.hero.subtitle}
            </p>
          </Reveal>
          <Reveal delay={0.7}>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <MagneticButton onClick={() => scrollTo('#contact')}>
                {config.hero.ctaPrimary}
                <ArrowRight size={16} aria-hidden="true" />
              </MagneticButton>
              <MagneticButton variant="ghost" onClick={() => scrollTo('#cases')}>
                {config.hero.ctaSecondary}
                <ArrowDownRight size={16} aria-hidden="true" />
              </MagneticButton>
            </div>
          </Reveal>
          <Reveal delay={0.85}>
            <div className="mt-10 flex flex-wrap gap-3">
              {config.hero.chips.map((chip) => (
                <span
                  key={chip}
                  className="rounded-full border border-white/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted"
                >
                  {chip}
                </span>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.4} className="relative mx-auto w-full max-w-[460px] lg:justify-self-end">
          <div data-hero-float className="relative">
            <MediaSlot slot={config.hero.media} className="aspect-[4/5] w-full shadow-glow" />
            <span className="chip float-chip glass absolute -left-4 top-10 md:-left-8">{config.hero.chips[0]}</span>
            <span className="chip float-chip glass absolute -right-3 bottom-24 md:-right-6" style={{ animationDelay: '1.2s' }}>
              {config.hero.chips[1]}
            </span>
            <span className="chip float-chip glass absolute -bottom-4 left-8" style={{ animationDelay: '2.1s' }}>
              {config.hero.chips[2]}
            </span>
          </div>
        </Reveal>
      </div>

      <div className="absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-3" aria-hidden="true">
        <span className="text-[10px] font-semibold uppercase tracking-[0.4em] text-ink-faint">Scroll</span>
        <span className="scroll-cue-line" />
      </div>
    </section>
  );
}