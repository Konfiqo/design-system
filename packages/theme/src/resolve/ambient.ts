import { contrastRatio } from '../color/contrast.js';
import { inGamut, toOklch } from '../color/convert.js';
import { BODY_TEXT_RATIO } from '../contrast.js';
import type { Mode } from '../types.js';
import { round4 } from '../util.js';
import type { ColorValue } from '../value/parse.js';
import type { GetColor, SetColor } from './brand.js';

/*
 * Ambient fields: two large blurred colour fields behind the app shell. A brand colour gives
 * them its hue only; lightness and a chroma ceiling are fixed per canvas tone, so any primary
 * (saturated, neon, near-black) produces a calm field. Values match the default (#c9d3ff /
 * #c6efe6 light, deep blue / teal dark) except for the dark chroma ceiling.
 */
type Tone = 'light' | 'dark';
const FIELD: Readonly<Record<Tone, readonly [Field, Field]>> = {
  light: [
    { l: 0.874, c: 0.062 },
    { l: 0.921, c: 0.044 },
  ],
  dark: [
    { l: 0.389, c: 0.08 },
    { l: 0.422, c: 0.071 },
  ],
};
interface Field {
  readonly l: number;
  readonly c: number;
}

/** Hue rotation of the second field when there is no brand accent. */
export const AMBIENT_HUE_ROTATION = 150;
/** Ambient fields are drawn at this opacity when the theme has no `ambient.opacity`. */
const DEFAULT_OPACITY: Readonly<Record<Tone, number>> = { light: 0.8, dark: 0.55 };
const STEP = 0.005;

const oklch = (l: number, c: number, h: number): ColorValue => ({
  colorSpace: 'oklch',
  components: [round4(l), round4(c), c === 0 ? 0 : round4(h)],
});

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

/**
 * A field of `hue` for the mode's canvas: fixed lightness, chroma capped at the field ceiling
 * (and at `chroma`, so a grey brand gives a grey field). Then, if body or muted text over the
 * field would drop below AA, the field moves toward the canvas lightness until it does not.
 */
function field(
  slot: 0 | 1,
  hue: number,
  chroma: number,
  canvas: ColorValue,
  texts: readonly ColorValue[],
  opacity: number,
): ColorValue {
  const canvasL = toOklch(canvas).components[0];
  const tone: Tone = canvasL < 0.5 ? 'dark' : 'light';
  const { l: startL, c: ceiling } = FIELD[tone][slot];
  const c0 = Math.min(ceiling, chroma);
  let l = startL;
  let value = oklch(l, fitChroma(l, c0, hue), hue);
  const readable = (v: ColorValue): boolean =>
    texts.every(
      (text) => contrastRatio(text, { ...v, alpha: opacity }, canvas) >= BODY_TEXT_RATIO + 0.01,
    );
  while (!readable(value) && Math.abs(l - canvasL) > STEP) {
    l += Math.sign(canvasL - l) * STEP;
    value = oklch(l, fitChroma(l, c0, hue), hue);
  }
  return value;
}

/**
 * Derives `color.ambient.1` from `primary` and `color.ambient.2` from `accent`, or from the
 * primary hue rotated by 150° when there is no accent. With `refit` (the neutral changed the
 * canvas), fields without a brand source keep their hue and are refitted to the new canvas.
 */
export function applyAmbient(
  primary: ColorValue | undefined,
  accent: ColorValue | undefined,
  set: SetColor,
  get: GetColor,
  opacityOf: (mode: Mode) => number | undefined,
  refit = false,
): void {
  for (const mode of ['light', 'dark'] as const) {
    const canvas = get(mode, 'color.surface.canvas');
    if (!canvas) continue;
    const tone: Tone = toOklch(canvas).components[0] < 0.5 ? 'dark' : 'light';
    const opacity = opacityOf(mode) ?? DEFAULT_OPACITY[tone];
    const texts = ['color.text.default', 'color.text.muted']
      .map((path) => get(mode, path))
      .filter((c): c is ColorValue => c !== undefined);
    const derive = (slot: 0 | 1, source: ColorValue | undefined, rotate = 0): void => {
      if (!source) return;
      const [, c, h] = toOklch(source).components;
      const path = slot === 0 ? 'color.ambient.1' : 'color.ambient.2';
      set(mode, path, field(slot, (h + rotate) % 360, c, canvas, texts, opacity));
    };
    const current = (path: string) => (refit ? get(mode, path) : undefined);
    derive(0, primary ?? current('color.ambient.1'));
    if (accent) derive(1, accent);
    else if (primary) derive(1, primary, AMBIENT_HUE_ROTATION);
    else derive(1, current('color.ambient.2'));
  }
}
