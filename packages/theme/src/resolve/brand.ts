import { contrastRatio } from '../color/contrast.js';
import {
  generateRamp,
  neutralAt,
  neutralRamp,
  type NeutralName,
  type Ramp,
} from '../color/ramp.js';
import { BODY_TEXT_RATIO, CONTRAST_PAIRS } from '../contrast.js';
import { toOklch } from '../color/convert.js';
import type { Mode } from '../types.js';
import type { ColorValue } from '../value/parse.js';

/** Writes one mode's color token. */
export type SetColor = (mode: Mode, path: string, value: ColorValue) => void;

/**
 * Neutral roles: the step of the neutral ramp each semantic color takes, read from the default
 * preset (sidebar colors, slightly tinted there, take the nearest step).
 */
const NEUTRAL_ROLES: Readonly<Record<Mode, Readonly<Record<string, string>>>> = {
  light: {
    'color.surface.canvas': '0',
    'color.surface.card': '0',
    'color.surface.popover': '0',
    'color.surface.muted': '100',
    'color.text.default': '950',
    'color.text.on-card': '950',
    'color.text.on-popover': '950',
    'color.text.muted': '500',
    'color.border.default': '200',
    'color.border.input': '200',
    'color.action.secondary': '100',
    'color.action.on-secondary': '900',
    'sidebar.background': '50',
    'sidebar.foreground': '900',
    'sidebar.border': '200',
    'sidebar.accent': '100',
    'sidebar.on-accent': '900',
  },
  dark: {
    'color.surface.canvas': '950',
    'color.surface.card': '900',
    'color.surface.popover': '900',
    'color.surface.muted': '800',
    'color.text.default': '50',
    'color.text.on-card': '50',
    'color.text.on-popover': '50',
    'color.text.muted': '400',
    'color.action.secondary': '800',
    'color.action.on-secondary': '50',
    'sidebar.background': '950',
    'sidebar.foreground': '200',
    'sidebar.accent': '800',
    'sidebar.on-accent': '200',
  },
};

/** Reads one mode's color token. */
export type GetColor = (mode: Mode, path: string) => ColorValue | undefined;

/**
 * Applies the neutral roles, then moves each role text away from its surface (keeping the tint)
 * until it reaches AA, so choosing a neutral never makes text unreadable.
 */
export function applyNeutral(name: NeutralName, set: SetColor, get: GetColor): void {
  const ramp = neutralRamp(name);
  for (const mode of ['light', 'dark'] as const) {
    const roles = NEUTRAL_ROLES[mode];
    for (const [path, step] of Object.entries(roles)) {
      const value = ramp[step];
      if (value) set(mode, path, value);
    }
    for (const { text, surface } of CONTRAST_PAIRS) {
      if (!(text in roles)) continue;
      let fg = get(mode, text);
      const bg = get(mode, surface);
      if (!fg || !bg) continue;
      const step = toOklchL(fg) > toOklchL(bg) ? 0.001 : -0.001;
      let l = toOklchL(fg);
      while (contrastRatio(fg, bg) < BODY_TEXT_RATIO && l > 0 && l < 1) {
        l = Math.min(1, Math.max(0, l + step));
        fg = neutralAt(name, l);
      }
      set(mode, text, fg);
    }
  }
}

const toOklchL = (color: ColorValue): number => toOklch(color).components[0];

const PURE_WHITE: ColorValue = { colorSpace: 'srgb', components: [1, 1, 1], hex: '#ffffff' };
const PURE_BLACK: ColorValue = { colorSpace: 'srgb', components: [0, 0, 0], hex: '#000000' };

/**
 * Text for a fill: the theme's light or dark ink, whichever reads better; if neither reaches AA
 * (mid-tone fills, where the dark ink is not black), pure white or black — one of the two always
 * does, since max(contrast with white, contrast with black) ≥ √21 ≈ 4.58.
 */
export function readableOn(surface: ColorValue, light: ColorValue, dark: ColorValue): ColorValue {
  const ink = contrastRatio(light, surface) >= contrastRatio(dark, surface) ? light : dark;
  if (contrastRatio(ink, surface) >= BODY_TEXT_RATIO) return ink;
  return contrastRatio(PURE_WHITE, surface) >= contrastRatio(PURE_BLACK, surface)
    ? PURE_WHITE
    : PURE_BLACK;
}

export interface Ink {
  readonly light: ColorValue;
  readonly dark: ColorValue;
}

export function applyPrimary(primary: ColorValue, ink: Ink, set: SetColor): void {
  const ramp = generateRamp(primary);
  const fill: Record<Mode, ColorValue> = { light: primary, dark: ramp['400'] };
  const ring: Record<Mode, ColorValue> = { light: ramp['500'], dark: ramp['400'] };
  for (const mode of ['light', 'dark'] as const) {
    const on = readableOn(fill[mode], ink.light, ink.dark);
    set(mode, 'color.action.primary', fill[mode]);
    set(mode, 'color.action.on-primary', on);
    set(mode, 'sidebar.primary', fill[mode]);
    set(mode, 'sidebar.on-primary', on);
    set(mode, 'color.focus.ring', ring[mode]);
    set(mode, 'sidebar.ring', ring[mode]);
  }
  applyAccent(ramp, set);
}

/** Accent surfaces: a pale tint in light, a deep one in dark, with matching text. */
export function applyAccent(ramp: Ramp, set: SetColor): void {
  const pairs: Record<Mode, [ColorValue, ColorValue]> = {
    light: [ramp['50'], ramp['900']],
    dark: [ramp['900'], ramp['100']],
  };
  for (const mode of ['light', 'dark'] as const) {
    const [surface, text] = pairs[mode];
    set(mode, 'color.surface.accent', surface);
    set(mode, 'color.text.on-accent', text);
    set(mode, 'sidebar.accent', surface);
    set(mode, 'sidebar.on-accent', text);
  }
}
