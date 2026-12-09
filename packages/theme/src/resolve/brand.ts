import { contrastRatio } from '../color/contrast.js';
import { generateRamp, neutralAt, type NeutralName, type Ramp } from '../color/ramp.js';
import { BODY_TEXT_RATIO, CONTRAST_PAIRS, pairContrast } from '../contrast.js';
import { toOklch } from '../color/convert.js';
import type { Mode, TokenMap } from '../types.js';
import type { ColorValue } from '../value/parse.js';

/** Writes one mode's color token. */
export type SetColor = (mode: Mode, path: string, value: ColorValue) => void;

/**
 * Neutral roles: the OKLCH lightness each semantic color takes on the chosen neutral, read from
 * the default preset (identity E: tinted canvas, white cards, translucent glass). A role with
 * `alpha` is a glass surface.
 */
interface NeutralRole {
  readonly l: number;
  readonly alpha?: number;
}
const NEUTRAL_ROLES: Readonly<Record<Mode, Readonly<Record<string, NeutralRole>>>> = {
  light: {
    'color.surface.canvas': { l: 0.942 },
    'color.surface.card': { l: 1 },
    'color.surface.popover': { l: 1 },
    'color.surface.muted': { l: 0.957 },
    'color.surface.subtle': { l: 0.981 },
    'color.surface.glass': { l: 1, alpha: 0.62 },
    'color.surface.glass-strong': { l: 1, alpha: 0.86 },
    'color.text.default': { l: 0.205 },
    'color.text.on-card': { l: 0.205 },
    'color.text.on-popover': { l: 0.205 },
    'color.text.muted': { l: 0.465 },
    'color.text.secondary': { l: 0.393 },
    'color.border.default': { l: 0.957 },
    'color.border.input': { l: 0.908 },
    'color.border.strong': { l: 0.843 },
    'color.action.secondary': { l: 0.957 },
    'color.action.on-secondary': { l: 0.205 },
    'sidebar.background': { l: 1, alpha: 0.62 },
    'sidebar.foreground': { l: 0.393 },
  },
  dark: {
    'color.surface.canvas': { l: 0.169 },
    'color.surface.card': { l: 0.227 },
    'color.surface.popover': { l: 0.227 },
    'color.surface.muted': { l: 0.266 },
    'color.surface.subtle': { l: 0.21 },
    'color.surface.glass': { l: 0.227, alpha: 0.6 },
    'color.surface.glass-strong': { l: 0.227, alpha: 0.86 },
    'color.text.default': { l: 0.945 },
    'color.text.on-card': { l: 0.945 },
    'color.text.on-popover': { l: 0.945 },
    'color.text.muted': { l: 0.723 },
    'color.text.secondary': { l: 0.853 },
    'color.action.secondary': { l: 0.285 },
    'color.action.on-secondary': { l: 0.945 },
    'sidebar.background': { l: 0.227, alpha: 0.6 },
    'sidebar.foreground': { l: 0.853 },
  },
};

/** Reads one mode's color token. */
export type GetColor = (mode: Mode, path: string) => ColorValue | undefined;

/**
 * Applies the neutral roles, then moves each role text away from its surface (keeping the tint)
 * until it reaches AA, so choosing a neutral never makes text unreadable.
 */
export function applyNeutral(
  name: NeutralName,
  set: SetColor,
  get: GetColor,
  tokensOf: (mode: Mode) => TokenMap,
): void {
  for (const mode of ['light', 'dark'] as const) {
    const roles = NEUTRAL_ROLES[mode];
    for (const [path, { l, alpha }] of Object.entries(roles)) {
      const value = neutralAt(name, l);
      set(mode, path, alpha === undefined ? value : { ...value, alpha });
    }
    for (const { text, surface } of CONTRAST_PAIRS) {
      // Ambient fields are refitted to the text afterwards (applyAmbient), not the reverse.
      if (!(text in roles) || surface.startsWith('color.ambient.')) continue;
      let fg = get(mode, text);
      const bg = get(mode, surface);
      if (!fg || !bg) continue;
      const step = toOklchL(fg) > toOklchL(bg) ? 0.001 : -0.001;
      let l = toOklchL(fg);
      const ratio = (color: ColorValue): number =>
        pairContrast(
          { ...tokensOf(mode), [text]: { type: 'color', value: color } },
          mode,
          text,
          surface,
        ) ?? Infinity;
      while (ratio(fg) < BODY_TEXT_RATIO && l > 0 && l < 1) {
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

/** Focus ring alpha per mode (identity E: a soft 3px ring in the accent hue). */
const RING_ALPHA: Readonly<Record<Mode, number>> = { light: 0.35, dark: 0.5 };
/** Alpha of the tinted shadow under the primary button (light mode only; dark keeps black). */
const PRIMARY_SHADOW_ALPHA = 0.28;

/** Writes one mode's token of any type. */
export type SetToken = (mode: Mode, path: string, value: unknown) => void;

/**
 * The brand primary fills the primary and accent actions; its ramp tints the focus ring, the
 * accent surfaces and (in light mode) the primary button's shadow.
 */
export function applyPrimary(
  primary: ColorValue,
  ink: Ink,
  set: SetColor,
  setToken: SetToken = () => undefined,
): void {
  const ramp = generateRamp(primary);
  const fill: Record<Mode, ColorValue> = { light: primary, dark: ramp['400'] };
  const ring: Record<Mode, ColorValue> = { light: ramp['500'], dark: ramp['400'] };
  for (const mode of ['light', 'dark'] as const) {
    const on = readableOn(fill[mode], ink.light, ink.dark);
    const focus: ColorValue = { ...ring[mode], alpha: RING_ALPHA[mode] };
    set(mode, 'color.action.primary', fill[mode]);
    set(mode, 'color.action.on-primary', on);
    set(mode, 'color.action.accent', fill[mode]);
    set(mode, 'color.action.on-accent', on);
    set(mode, 'sidebar.primary', fill[mode]);
    set(mode, 'sidebar.on-primary', on);
    set(mode, 'color.focus.ring', focus);
    set(mode, 'sidebar.ring', focus);
  }
  for (const path of ['shadow.action-primary', 'shadow.action-accent']) {
    setToken('light', path, [
      {
        color: { ...primary, alpha: PRIMARY_SHADOW_ALPHA },
        offsetX: { value: 0, unit: 'px' },
        offsetY: { value: 10, unit: 'px' },
        blur: { value: 24, unit: 'px' },
        spread: { value: 0, unit: 'px' },
      },
    ]);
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
