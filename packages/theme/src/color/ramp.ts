import { round4 } from '../util.js';
import type { ColorValue } from '../value/parse.js';
import { inGamut, toOklch } from './convert.js';

export const RAMP_STEPS = [
  '50',
  '100',
  '200',
  '300',
  '400',
  '500',
  '600',
  '700',
  '800',
  '900',
  '950',
] as const;
export type RampStep = (typeof RAMP_STEPS)[number];
export type Ramp = Readonly<Record<RampStep, ColorValue>>;

/** OKLCH lightness per step, and the share of the input chroma each step keeps. */
const STEP_LIGHTNESS: Record<RampStep, number> = {
  '50': 0.97,
  '100': 0.932,
  '200': 0.882,
  '300': 0.809,
  '400': 0.707,
  '500': 0.623,
  '600': 0.546,
  '700': 0.488,
  '800': 0.424,
  '900': 0.379,
  '950': 0.282,
};
const STEP_CHROMA: Record<RampStep, number> = {
  '50': 0.12,
  '100': 0.25,
  '200': 0.45,
  '300': 0.7,
  '400': 0.92,
  '500': 1,
  '600': 1,
  '700': 0.92,
  '800': 0.8,
  '900': 0.68,
  '950': 0.52,
};

const oklch = (l: number, c: number, h: number): ColorValue => ({
  colorSpace: 'oklch',
  components: [round4(l), round4(c), c === 0 ? 0 : round4(h)],
});

/** Largest chroma ≤ `c` at (l, h) that stays in sRGB (binary search). */
function fitChroma(l: number, c: number, h: number): number {
  if (c <= 0 || inGamut(oklch(l, c, h))) return Math.max(0, c);
  let lo = 0;
  let hi = c;
  for (let i = 0; i < 16; i++) {
    const mid = (lo + hi) / 2;
    if (inGamut(oklch(l, mid, h))) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** An 11-step ramp (50 lightest … 950 darkest) in the hue of `base`. */
export function generateRamp(base: ColorValue): Ramp {
  const [, chroma, hue] = toOklch(base).components;
  const entries = RAMP_STEPS.map((step) => {
    const l = STEP_LIGHTNESS[step];
    return [step, oklch(l, fitChroma(l, chroma * STEP_CHROMA[step], hue), hue)] as const;
  });
  return Object.fromEntries(entries) as Record<RampStep, ColorValue>;
}

export const NEUTRAL_NAMES = ['neutral', 'slate', 'gray', 'zinc', 'stone'] as const;
export type NeutralName = (typeof NEUTRAL_NAMES)[number];

/** Base `color.neutral.*` lightness; tinted neutrals reuse it so every role keeps its contrast. */
const NEUTRAL_LIGHTNESS: Readonly<Record<string, number>> = {
  '0': 1,
  '50': 0.985,
  '100': 0.97,
  '200': 0.922,
  '300': 0.87,
  '400': 0.708,
  '500': 0.556,
  '600': 0.439,
  '700': 0.371,
  '800': 0.269,
  '900': 0.205,
  '950': 0.145,
};

const NEUTRAL_TINTS: Readonly<Record<NeutralName, { hue: number; chroma: number }>> = {
  neutral: { hue: 0, chroma: 0 },
  slate: { hue: 257, chroma: 0.045 },
  gray: { hue: 264, chroma: 0.025 },
  zinc: { hue: 286, chroma: 0.014 },
  stone: { hue: 56, chroma: 0.012 },
};

/** A neutral of the given tint at any lightness (chroma fades toward white and black). */
export function neutralAt(name: NeutralName, l: number): ColorValue {
  const { hue, chroma } = NEUTRAL_TINTS[name];
  const c = chroma * Math.min(1, 4 * l * (1 - l));
  return oklch(l, fitChroma(l, c, hue), hue);
}

/** Neutral ramp keyed like `color.neutral.*` (`0`, `50` … `950`). */
export function neutralRamp(name: NeutralName): Readonly<Record<string, ColorValue>> {
  return Object.fromEntries(
    Object.entries(NEUTRAL_LIGHTNESS).map(([step, l]) => [step, neutralAt(name, l)]),
  );
}
