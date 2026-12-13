import { ArrowUp } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useConfig } from '../../state/ConfigContext';
import { useScroll } from '../../state/ScrollContext';

const CIRCUMFERENCE = 2 * Math.PI * 20;

/** Правый рельс: точки секций с активным свечением + орб «наверх» с прогрессом скролла. */
export function RightRail(): JSX.Element {
  const { config } = useConfig();
  const { scrollTo } = useScroll();
  const [active, setActive] = useState('');
  const [visible, setVisible] = useState(false);
  const ringRef = useRef<SVGCircleElement>(null);

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    const rebuild = (): void => {
      observer?.disconnect();
      const sections = config.nav
        .map((item) => document.getElementById(item.href.slice(1)))
        .filter((el): el is HTMLElement => el !== null);
      if (sections.length === 0) return;
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) setActive(`#${entry.target.id}`);
          }
        },
        { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
      );
      sections.forEach((section) => observer?.observe(section));
    };
    rebuild();
    window.addEventListener('swadow:sections-changed', rebuild);
    return () => {
      observer?.disconnect();
      window.removeEventListener('swadow:sections-changed', rebuild);
    };
  }, [config.nav]);

  useEffect(() => {
    let raf = 0;
    let queued = false;
    const paint = (): void => {
      queued = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      setVisible(window.scrollY > 600);
      const ring = ringRef.current;
      if (ring) ring.style.strokeDashoffset = String(CIRCUMFERENCE * (1 - p));
    };
    const onScroll = (): void => {
      if (!queued) {
        queued = true;
        raf = requestAnimationFrame(paint);
      }
    };
    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  return (
    <>
      <nav
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex"
        aria-label="Быстрая навигация по секциям"
      >
        <button
          type="button"
          onClick={() => scrollTo(0)}
          className="rail-dot"
          aria-label="На главный экран"
          title="Наверх"
        />
        {config.nav.map((item) => (
          <button
            key={item.href}
            type="button"
            onClick={() => scrollTo(item.href)}
            className={`rail-dot ${active === item.href ? 'rail-dot--active' : ''}`}
            aria-label={item.label}
            title={item.label}
          />
        ))}
      </nav>
      <button
        type="button"
        onClick={() => scrollTo(0)}
        aria-label="Вернуться наверх"
        className={`fixed bottom-6 right-6 z-40 grid h-12 w-12 place-items-center rounded-full border border-accent/40 bg-bg-primary/80 text-accent-soft shadow-glow-sm backdrop-blur-md transition-all duration-500 hover:bg-accent hover:text-white ${
          visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-6 opacity-0'
        }`}
      >
        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
          <circle cx="24" cy="24" r="20" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="2" />
          <circle
            ref={ringRef}
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="rgb(var(--accent-primary))"
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={CIRCUMFERENCE}
          />
        </svg>
        <ArrowUp size={16} aria-hidden="true" />
      </button>
    </>
  );
}