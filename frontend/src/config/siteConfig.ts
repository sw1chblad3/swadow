import rawPresets from '../../../shared/presets.json';
import { fetchSiteConfig } from '../lib/api';
import {
  presetsFileSchema,
  type ApiSource,
  type PresetId,
  type PresetsFile,
} from '../types/site';

/**
 * Fallback-пресеты валидируются на этапе загрузки модуля.
 * Файл общий с бэкендом (shared/presets.json) — один источник правды.
 */
export const FALLBACK_PRESETS: PresetsFile = presetsFileSchema.parse(rawPresets);

export const PRESET_ORDER: readonly PresetId[] = ['agency', 'product', 'expert'];

export interface PresetMeta {
  id: PresetId;
  label: string;
  description: string;
}

export const PRESET_META: readonly PresetMeta[] = [
  {
    id: 'agency',
    label: 'Агентство / Студия',
    description: 'Флагман digital-студии: кейсы, смета, процесс.',
  },
  {
    id: 'product',
    label: 'Премиум-продукт',
    description: 'E-commerce витрина уровня люкс с 3D-опытом.',
  },
  {
    id: 'expert',
    label: 'Эксперт / Личный бренд',
    description: 'Машина доверия: услуги, кейсы, запись.',
  },
];

export interface LoadedConfig {
  file: PresetsFile;
  source: ApiSource;
}

/** Никогда не бросает: при любой проблеме сервера отдаёт локальные пресеты. */
export async function loadSiteConfig(): Promise<LoadedConfig> {
  try {
    const json = await fetchSiteConfig();
    const parsed = presetsFileSchema.safeParse(json);
    if (parsed.success) {
      return { file: parsed.data, source: 'api' };
    }
  } catch {
    /* сеть/таймаут/невалидный ответ → тихий fallback */
  }
  return { file: FALLBACK_PRESETS, source: 'fallback' };
}