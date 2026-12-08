import type { ColorValue } from '../value/parse.js';
import { toLinear, toSrgb, type Srgb } from './convert.js';

const WHITE: ColorValue = { colorSpace: 'srgb', components: [1, 1, 1] };

/** `fg` painted over `bg` (gamma-space alpha blending, as browsers do). `bg` is flattened onto `backdrop`. */
export function composite(fg: ColorValue, bg: ColorValue, backdrop: ColorValue = WHITE): Srgb {
  const under = flatten(bg, backdrop);
  const top = toSrgb(fg);
  const a = top.alpha;
  return {
    r: top.r * a + under.r * (1 - a),
    g: top.g * a + under.g * (1 - a),
    b: top.b * a + under.b * (1 - a),
    alpha: 1,
  };
}

function flatten(color: ColorValue, backdrop: ColorValue): Srgb {
  const c = toSrgb(color);
  if (c.alpha >= 1) return c;
  const d = toSrgb(backdrop);
  return {
    r: c.r * c.alpha + d.r * (1 - c.alpha),
    g: c.g * c.alpha + d.g * (1 - c.alpha),
    b: c.b * c.alpha + d.b * (1 - c.alpha),
    alpha: 1,
  };
}

const asColor = (s: Srgb): ColorValue => ({ colorSpace: 'srgb', components: [s.r, s.g, s.b] });

/** WCAG 2.x relative luminance (alpha ignored). */
export function relativeLuminance(color: ColorValue): number {
  const [r, g, b] = toLinear(color);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG 2.x contrast ratio of `fg` over `bg`; translucent colors are composited first. */
export function contrastRatio(
  fg: ColorValue,
  bg: ColorValue,
  backdrop: ColorValue = WHITE,
): number {
  const under = asColor(flatten(bg, backdrop));
  const over = asColor(composite(fg, under));
  const [hi, lo] = [relativeLuminance(over), relativeLuminance(under)].sort((a, b) => b - a) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}
