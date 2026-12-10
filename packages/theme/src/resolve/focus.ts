import { NON_TEXT_RATIO, pairContrast } from '../contrast.js';
import { MODES, type Mode, type TokenMap } from '../types.js';
import type { ColorValue } from '../value/parse.js';

/** Where the solid ring is drawn; each must reach 3:1. */
const RING_SURFACES = ['color.surface.canvas', 'color.surface.card'] as const;
/** Ring colour candidates, in order: the accent, the primary action, then ink. */
const CANDIDATES = ['color.action.accent', 'color.action.primary', 'color.text.default'] as const;

/**
 * Sets `color.focus.solid` per mode to the first candidate with 3:1 on canvas and card, so a
 * pale brand colour never leaves keyboard focus invisible. Ink is the last resort (kept even if
 * it also fails; `checkContrast` then reports it).
 */
export function applyFocusRing(
  tokensOf: (mode: Mode) => TokenMap,
  setColor: (mode: Mode, path: string, value: ColorValue) => void,
): void {
  for (const mode of MODES) {
    const tokens = tokensOf(mode);
    if (!tokens['color.focus.solid']) continue;
    const passes = (path: string): boolean =>
      RING_SURFACES.every(
        (surface) => (pairContrast(tokens, mode, path, surface) ?? 0) >= NON_TEXT_RATIO,
      );
    const chosen =
      CANDIDATES.find((path) => tokens[path] !== undefined && passes(path)) ?? 'color.text.default';
    const value = tokens[chosen]?.value as ColorValue | undefined;
    if (value) setColor(mode, 'color.focus.solid', value);
  }
}
