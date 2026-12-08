import { BASE, DIFFS, PRESETS } from './generated/data.js';
import type { PresetInfo, ThemeTokens } from './types.js';

export const DEFAULT_PRESET = 'default';

/** Presets in gallery order, `default` first. */
export const PRESET_LIST: readonly PresetInfo[] = PRESETS;
export const PRESET_IDS: readonly string[] = PRESETS.map((p) => p.id);

export const isPresetId = (id: string): boolean => PRESET_IDS.includes(id);

/** Full token set of a preset (base merged with the preset's overrides). */
export function presetTokens(id: string): ThemeTokens {
  if (id === DEFAULT_PRESET) return BASE;
  const diff = DIFFS[id];
  if (diff === undefined) throw new RangeError(`unknown preset "${id}"`);
  return {
    shared: { ...BASE.shared, ...diff.shared },
    light: { ...BASE.light, ...diff.light },
    dark: { ...BASE.dark, ...diff.dark },
  };
}
