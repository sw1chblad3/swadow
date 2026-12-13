import { useEffect, useRef } from 'react';

/** Градиентный индикатор прогресса скролла в самом верху страницы. */
export function ScrollProgress(): JSX.Element {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    let raf = 0;
    let queued = false;

    const paint = (): void => {
      queued = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      bar.style.transform = `scaleX(${Math.min(1, Math.max(0, p))})`;
    };
    const onScroll = (): void => {
      if (!queued) {
        queued = true;
        raf = requestAnimationFrame(paint);
      }
    };

    paint();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px]" aria-hidden="true">
      <div ref={barRef} className="progress-gradient h-full origin-left scale-x-0 shadow-glow-sm" />
    </div>
  );
}