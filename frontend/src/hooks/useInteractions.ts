import { useEffect, useState, type RefObject } from 'react';
import { gsap } from '../lib/gsap';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent): void => setReduced(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

export function useFinePointer(): boolean {
  const [fine, setFine] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(pointer: fine)').matches : false,
  );
  useEffect(() => {
    const query = window.matchMedia('(pointer: fine)');
    const onChange = (event: MediaQueryListEvent): void => setFine(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return fine;
}

/** Магнитное притяжение элемента к курсору с эластичным возвратом. */
export function useMagnetic(ref: RefObject<HTMLElement>, strength = 0.32): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (
      !window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const onMove = (event: PointerEvent): void => {
      const rect = element.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      gsap.to(element, { x: dx * strength, y: dy * strength, duration: 0.4, ease: 'power3.out', overwrite: 'auto' });
    };
    const onLeave = (): void => {
      gsap.to(element, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
    };
    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerleave', onLeave);
    return () => {
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf(element);
      gsap.set(element, { x: 0, y: 0 });
    };
  }, [ref, strength]);
}

/** Координаты «фонарика» для spotlight-карточек (CSS-переменные, без ре-рендеров). */
export function useSpotlight(ref: RefObject<HTMLElement>): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const onMove = (event: PointerEvent): void => {
      const rect = element.getBoundingClientRect();
      element.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
      element.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    };
    element.addEventListener('pointermove', onMove, { passive: true });
    return () => element.removeEventListener('pointermove', onMove);
  }, [ref]);
}

/** Мягкий 3D-наклон карточки за курсором (compositor-friendly, без ре-рендеров). */
export function useTilt(ref: RefObject<HTMLElement>, maxDeg = 5): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (
      !window.matchMedia('(pointer: fine)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    let raf = 0;
    let rx = 0;
    let ry = 0;
    const apply = (): void => {
      raf = 0;
      element.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    };
    const onMove = (event: PointerEvent): void => {
      const rect = element.getBoundingClientRect();
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      ry = px * maxDeg;
      rx = -py * maxDeg;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const onLeave = (): void => {
      rx = 0;
      ry = 0;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    element.addEventListener('pointermove', onMove, { passive: true });
    element.addEventListener('pointerleave', onLeave);
    return () => {
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
      element.style.transform = '';
    };
  }, [ref, maxDeg]);
}