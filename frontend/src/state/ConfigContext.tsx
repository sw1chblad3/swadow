import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { FALLBACK_PRESETS, loadSiteConfig } from '../config/siteConfig';
import { hexToRgbTriple } from '../lib/format';
import {
  presetIdSchema,
  type ApiSource,
  type PresetId,
  type PresetsFile,
  type SiteConfig,
} from '../types/site';

const STORAGE_KEY = 'swadow:preset';

interface ConfigContextValue {
  config: SiteConfig;
  presetId: PresetId;
  setPreset: (id: PresetId) => void;
  source: ApiSource;
  loading: boolean;
}

const ConfigContext = createContext<ConfigContextValue | null>(null);

function readStoredPreset(): PresetId {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = presetIdSchema.safeParse(raw);
    if (parsed.success) return parsed.data;
  } catch {
    /* приватный режим / заблокированное хранилище */
  }
  return 'agency';
}

export function ConfigProvider({ children }: { children: ReactNode }): JSX.Element {
  const [presetId, setPresetId] = useState<PresetId>(readStoredPreset);
  const [file, setFile] = useState<PresetsFile>(FALLBACK_PRESETS);
  const [source, setSource] = useState<ApiSource>('fallback');
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let alive = true;
    void loadSiteConfig().then((loaded) => {
      if (!alive) return;
      setFile(loaded.file);
      setSource(loaded.source);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const setPreset = useCallback((id: PresetId): void => {
    setPresetId(id);
    try {
      window.localStorage.setItem(STORAGE_KEY, id);
    } catch {
      /* noop */
    }
  }, []);

  const config = file.presets[presetId];

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--bg-primary', hexToRgbTriple(config.theme.bgPrimary));
    root.style.setProperty('--bg-secondary', hexToRgbTriple(config.theme.bgSecondary));
    root.style.setProperty('--accent-primary', hexToRgbTriple(config.theme.accentPrimary));
    root.style.setProperty('--accent-soft', hexToRgbTriple(config.theme.accentSoft));
    root.style.setProperty('--accent-deep', hexToRgbTriple(config.theme.accentDeep));
    document.title = config.meta.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', config.meta.description);
  }, [config]);

  const value = useMemo<ConfigContextValue>(
    () => ({ config, presetId, setPreset, source, loading }),
    [config, presetId, setPreset, source, loading],
  );

  return <ConfigContext.Provider value={value}>{children}</ConfigContext.Provider>;
}

export function useConfig(): ConfigContextValue {
  const context = useContext(ConfigContext);
  if (!context) {
    throw new Error('useConfig должен вызываться внутри ConfigProvider');
  }
  return context;
}