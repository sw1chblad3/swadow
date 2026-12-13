import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { SoundEngine, type SoundKind } from '../lib/audio';

const STORAGE_KEY = 'swadow:sound';

interface SoundContextValue {
  enabled: boolean;
  toggle: () => void;
  play: (kind: SoundKind) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

function readStored(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function SoundProvider({ children }: { children: ReactNode }): JSX.Element {
  const [engine] = useState<SoundEngine>(() => new SoundEngine());
  const [enabled, setEnabled] = useState<boolean>(readStored);

  useEffect(() => {
    engine.setEnabled(enabled);
  }, [engine, enabled]);

  useEffect(() => () => engine.dispose(), [engine]);

  const toggle = useCallback((): void => {
    const next = !enabled;
    setEnabled(next);
    engine.setEnabled(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    } catch {
      /* noop */
    }
    if (next) engine.play('toggle');
  }, [enabled, engine]);

  const play = useCallback(
    (kind: SoundKind): void => {
      engine.play(kind);
    },
    [engine],
  );

  const value = useMemo<SoundContextValue>(
    () => ({ enabled, toggle, play }),
    [enabled, toggle, play],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound(): SoundContextValue {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound должен вызываться внутри SoundProvider');
  }
  return context;
}