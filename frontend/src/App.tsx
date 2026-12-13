import { motion } from 'framer-motion';
import Lenis from 'lenis';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { GrainOverlay } from './components/fx/GrainOverlay';
import { Marquee } from './components/fx/Marquee';
import { Preloader } from './components/fx/Preloader';
import { WebGLBackground } from './components/fx/WebGLBackground';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { DemoPanel } from './components/ui/DemoPanel';
import { RightRail } from './components/ui/RightRail';
import { ScrollProgress } from './components/ui/ScrollProgress';
import { SectionSkeleton } from './components/ui/SectionSkeleton';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { useReducedMotion } from './hooks/useInteractions';
import { gsap, ScrollTrigger } from './lib/gsap';
import { Hero } from './sections/Hero';
import { ConfigProvider, useConfig } from './state/ConfigContext';
import { ScrollProvider, type ScrollApi } from './state/ScrollContext';
import { SoundProvider } from './state/SoundContext';
import { ToastProvider } from './state/ToastContext';
import type { Quote } from './types/site';

const Bento = lazy(() => import('./sections/Bento').then((m) => ({ default: m.Bento })));
const Showcase = lazy(() => import('./sections/Showcase').then((m) => ({ default: m.Showcase })));
const Compare = lazy(() => import('./sections/Compare').then((m) => ({ default: m.Compare })));
const Metrics = lazy(() => import('./sections/Metrics').then((m) => ({ default: m.Metrics })));
const Calculator = lazy(() => import('./sections/Calculator').then((m) => ({ default: m.Calculator })));
const Process = lazy(() => import('./sections/Process').then((m) => ({ default: m.Process })));
const Bot = lazy(() => import('./sections/Bot').then((m) => ({ default: m.Bot })));
const Contact = lazy(() => import('./sections/Contact').then((m) => ({ default: m.Contact })));

function RefreshOnMount(): null {
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      window.dispatchEvent(new Event('swadow:sections-changed'));
    });
    return () => cancelAnimationFrame(raf);
  }, []);
  return null;
}

function LazySection({ children }: { children: ReactNode }): JSX.Element {
  return (
    <Suspense fallback={<SectionSkeleton />}>
      <RefreshOnMount />
      {children}
    </Suspense>
  );
}

function Shell(): JSX.Element {
  const { config, presetId } = useConfig();
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [quote, setQuote] = useState<Quote | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const lockCountRef = useRef(0);

  useEffect(() => {
    if (!ready || reduced) return;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenisRef.current = lenis;
    const onScroll = (): void => ScrollTrigger.update();
    lenis.on('scroll', onScroll);
    const raf = (time: number): void => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [ready, reduced]);

  useEffect(() => {
    document.documentElement.classList.toggle('preload-locked', !ready);
    return () => document.documentElement.classList.remove('preload-locked');
  }, [ready]);

  useEffect(() => {
    setQuote(null);
  }, [presetId]);

  useEffect(() => {
    if (!ready) return;
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => cancelAnimationFrame(raf);
  }, [presetId, ready]);

  useEffect(() => {
    if (!ready) return;
    let alive = true;
    document.fonts.ready
      .then(() => {
        if (alive) ScrollTrigger.refresh();
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [ready]);

  const scrollTo = useCallback((target: number | string, immediate = false): void => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, {
        offset: typeof target === 'string' ? -88 : 0,
        immediate,
        duration: immediate ? 0 : 1.2,
      });
      return;
    }
    if (typeof target === 'number') {
      window.scrollTo({ top: target, behavior: immediate ? 'auto' : 'smooth' });
      return;
    }
    const element = document.querySelector(target);
    if (element) {
      const top = element.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top, behavior: immediate ? 'auto' : 'smooth' });
    }
  }, []);

  const lock = useCallback((): void => {
    lockCountRef.current += 1;
    document.documentElement.classList.add('scroll-locked');
    lenisRef.current?.stop();
  }, []);

  const unlock = useCallback((): void => {
    lockCountRef.current = Math.max(0, lockCountRef.current - 1);
    if (lockCountRef.current === 0) {
      document.documentElement.classList.remove('scroll-locked');
      lenisRef.current?.start();
    }
  }, []);

  const scrollApi = useMemo<ScrollApi>(() => ({ scrollTo, lock, unlock }), [scrollTo, lock, unlock]);

  const onQuote = useCallback(
    (next: Quote): void => {
      setQuote(next);
      scrollTo('#contact');
    },
    [scrollTo],
  );

  const sections: JSX.Element[] = [
    <Hero />,
    <section className="marquee-band" aria-hidden="true">
      <Marquee items={config.marquee.items} />
      <Marquee items={config.marquee.items} reverse className="mt-4 opacity-60" />
    </section>,
    <LazySection><Bento /></LazySection>,
    <LazySection><Showcase /></LazySection>,
    <LazySection><Compare /></LazySection>,
    <LazySection><Metrics /></LazySection>,
    <LazySection><Calculator onQuote={onQuote} /></LazySection>,
    <LazySection><Process /></LazySection>,
    <LazySection><Bot /></LazySection>,
    <LazySection><Contact quote={quote} /></LazySection>,
  ];

  return (
    <ScrollProvider api={scrollApi}>
      <a href="#main" className="skip-link">К содержимому</a>
      <WebGLBackground
        accent={config.theme.accentPrimary}
        className="fixed inset-0 -z-10 h-full w-full"
      />
      <GrainOverlay />
      {!ready && <Preloader onDone={() => setReady(true)} />}
      {ready && (
        <>
          <ScrollProgress />
          <Header />
          <RightRail />
          <motion.main
            id="main"
            key={presetId}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            {sections.map((section, index) => (
              <ErrorBoundary
                key={`${presetId}-${index}`}
                fallback={
                  <div className="section-shell text-sm text-ink-faint">
                    Секция временно недоступна — остальной сайт продолжает работать.
                  </div>
                }
              >
                {section}
              </ErrorBoundary>
            ))}
          </motion.main>
          <Footer />
          <DemoPanel />
        </>
      )}
    </ScrollProvider>
  );
}

export default function App(): JSX.Element {
  return (
    <ErrorBoundary>
      <ConfigProvider>
        <ToastProvider>
          <SoundProvider>
            <Shell />
          </SoundProvider>
        </ToastProvider>
      </ConfigProvider>
    </ErrorBoundary>
  );
}