import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../../hooks/useInteractions';

interface PreloaderProps {
  onDone: () => void;
}

const BRAND = 'SWADOW';
const COUNT_MS = 1700;

/** Прелоадер: градиентный бренд и счётчик (обновляются напрямую в DOM), шторки. */
export function Preloader({ onDone }: PreloaderProps): JSX.Element {
  const reduced = useReducedMotion();
  const [exiting, setExiting] = useState(false);
  const doneRef = useRef(false);
  const timeoutRef = useRef(0);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const finish = (): void => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  useEffect(() => {
    if (reduced) {
      timeoutRef.current = window.setTimeout(finish, 250);
      return () => window.clearTimeout(timeoutRef.current);
    }
    let raf = 0;
    const startedAt = performance.now();
    const tick = (now: number): void => {
      const p = Math.min(1, (now - startedAt) / COUNT_MS);
      const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const value = Math.round(eased * 100);
      if (counterRef.current) counterRef.current.textContent = String(value);
      if (barRef.current) barRef.current.style.width = `${value}%`;
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        timeoutRef.current = window.setTimeout(() => setExiting(true), 220);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timeoutRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced]);

  const curtainTransition = { duration: 0.85, ease: [0.83, 0, 0.17, 1] as const };

  return (
    <div className="fixed inset-0 z-[100]" aria-hidden="true">
      <motion.div
        className="absolute left-0 top-0 h-1/2 w-full border-b border-accent/20 bg-bg-secondary"
        animate={exiting ? { y: '-100%' } : { y: 0 }}
        transition={curtainTransition}
        onAnimationComplete={() => {
          if (exiting) finish();
        }}
      />
      <motion.div
        className="absolute bottom-0 left-0 h-1/2 w-full bg-bg-secondary"
        animate={exiting ? { y: '100%' } : { y: 0 }}
        transition={curtainTransition}
      />
      <motion.div
        className="absolute inset-0 flex flex-col items-center justify-center gap-6"
        animate={exiting ? { opacity: 0, scale: 0.96 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
      >
        <div className="overflow-hidden">
          <motion.span
            className="shimmer-text shimmer-glow block font-display text-4xl font-extrabold tracking-[0.14em] md:text-6xl"
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            transition={{ delay: 0.1, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            {BRAND}
          </motion.span>
        </div>
        <motion.p
          className="text-[10px] font-semibold uppercase tracking-[0.4em] text-ink-muted"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        >
          White-Label Engine // by siqre
        </motion.p>
      </motion.div>
      <motion.div
        className="absolute bottom-8 right-8"
        animate={exiting ? { opacity: 0 } : { opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <span className="shimmer-text font-display text-6xl font-extrabold tabular-nums md:text-8xl">
          <span ref={counterRef}>0</span>
        </span>
      </motion.div>
      <div className="absolute bottom-0 left-0 h-[2px] w-full bg-white/5">
        <div ref={barRef} className="progress-gradient h-full w-0 shadow-glow-sm" />
      </div>
    </div>
  );
}