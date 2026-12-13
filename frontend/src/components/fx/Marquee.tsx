import { Sparkle } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useReducedMotion } from '../../hooks/useInteractions';
import { gsap } from '../../lib/gsap';

interface MarqueeProps {
  items: string[];
  reverse?: boolean;
  className?: string;
}

/** Бегущая строка: скорость и направление реагируют на скролл, ховер притормаживает. */
export function Marquee({ items, reverse = false, className }: MarqueeProps): JSX.Element {
  const trackRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track || reduced) return;

    const tween = reverse
      ? gsap.fromTo(track, { xPercent: -50 }, { xPercent: 0, ease: 'none', duration: 26, repeat: -1 })
      : gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, ease: 'none', duration: 26, repeat: -1 });

    let lastY = window.scrollY;
    let hoverFactor = 1;
    let settleTimer = 0;

    const applyScale = (scale: number): void => {
      gsap.to(tween, { timeScale: scale, duration: 0.5, overwrite: true });
    };

    const onScroll = (): void => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      if (delta === 0) return;
      const direction = delta > 0 ? 1 : -1;
      const boost = 1 + Math.min(Math.abs(delta) * 0.06, 2.5);
      applyScale(direction * boost * hoverFactor);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => applyScale(hoverFactor), 160);
    };

    const onEnter = (): void => {
      hoverFactor = 0.15;
      applyScale(tween.timeScale() > 0 ? 0.15 : -0.15);
    };
    const onLeave = (): void => {
      hoverFactor = 1;
      applyScale(tween.timeScale() >= 0 ? 1 : -1);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    track.addEventListener('pointerenter', onEnter);
    track.addEventListener('pointerleave', onLeave);

    return () => {
      window.removeEventListener('scroll', onScroll);
      track.removeEventListener('pointerenter', onEnter);
      track.removeEventListener('pointerleave', onLeave);
      window.clearTimeout(settleTimer);
      gsap.killTweensOf(tween);
      tween.kill();
      gsap.set(track, { xPercent: 0 });
    };
  }, [reverse, reduced, items]);

  const row = (hidden: boolean): JSX.Element => (
    <div
      className="flex shrink-0 items-center gap-8 pr-8"
      aria-hidden={hidden || undefined}
    >
      {items.map((item, index) => (
        <span
          key={`${item}-${index}`}
          className="flex items-center gap-8 whitespace-nowrap font-display text-sm font-semibold uppercase tracking-[0.3em] text-ink-muted"
        >
          {item}
          <Sparkle size={13} className="shrink-0 text-accent" aria-hidden="true" />
        </span>
      ))}
    </div>
  );

  return (
    <div className={`overflow-hidden ${className ?? ''}`}>
      <div ref={trackRef} className="flex w-max will-change-transform">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}