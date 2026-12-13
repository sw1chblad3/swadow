import { useEffect, useRef } from 'react';
import { Reveal } from '../fx/Reveal';
import { ShimmerText } from '../fx/ShimmerText';
import { useReducedMotion } from '../../hooks/useInteractions';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#§∆';

interface DecodeKickerProps {
  text: string;
}

/** Кикер с эффектом расшифровки символов (пишется напрямую в DOM). */
function DecodeKicker({ text }: DecodeKickerProps): JSX.Element {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (reduced) {
      element.textContent = text;
      return;
    }
    let raf = 0;
    let started = false;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry?.isIntersecting || started) return;
        started = true;
        observer.disconnect();
        const startedAt = performance.now();
        const duration = 620;
        const tick = (now: number): void => {
          const p = Math.min(1, (now - startedAt) / duration);
          const revealed = Math.floor(p * text.length);
          let out = '';
          for (let i = 0; i < text.length; i += 1) {
            if (i < revealed || text[i] === ' ') out += text[i];
            else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          element.textContent = out;
          if (p < 1) raf = requestAnimationFrame(tick);
          else element.textContent = text;
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [text, reduced]);

  return (
    <span ref={ref} className="kicker">
      {text}
    </span>
  );
}

interface SectionHeadProps {
  kicker: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
}

/** Единый заголовочный блок всех секций: одинаковый ритм и типографика везде. */
export function SectionHead({ kicker, title, subtitle, align = 'left' }: SectionHeadProps): JSX.Element {
  const centered = align === 'center';
  return (
    <div className={centered ? 'text-center' : ''}>
      <DecodeKicker text={kicker} />
      <ShimmerText as="h2" text={title} className="section-title" />
      {subtitle !== undefined && (
        <Reveal delay={0.1}>
          <p className={`section-sub ${centered ? 'section-sub-center' : ''}`}>{subtitle}</p>
        </Reveal>
      )}
    </div>
  );
}