import { round4 } from '../util.js';
import type { ColorValue } from '../value/parse.js';

/** sRGB channels in 0–1 (gamma-encoded) plus alpha. */
export interface Srgb {
  r: number;
  g: number;
  b: number;
  alpha: number;
}

const decode = (c: number): number => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const encode = (c: number): number =>
  c <= 0.0031308 ? 12.92 * c : 1.055 * Math.sign(c) * Math.abs(c) ** (1 / 2.4) - 0.055;

/** OKLCH → linear sRGB (unclipped), Björn Ottosson's OKLab matrices. */
function oklchToLinear(l: number, c: number, h: number): [number, number, number] {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);
  const l_ = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m_ = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s_ = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l_ - 3.3077115913 * m_ + 0.2309699292 * s_,
    -1.2684380046 * l_ + 2.6097574011 * m_ - 0.3413193965 * s_,
    -0.0041960863 * l_ - 0.7034186147 * m_ + 1.707614701 * s_,
  ];
}

const alphaOf = (color: ColorValue): number => color.alpha ?? 1;

/** Gamma-encoded sRGB channels, unclipped. */
function rawSrgb(color: ColorValue): [number, number, number] {
  const [x, y, z] = color.components;
  if (color.colorSpace === 'srgb') return [x, y, z];
  const [r, g, b] = oklchToLinear(x, y, z);
  return [encode(r), encode(g), encode(b)];
}

/** Within sRGB (a small tolerance absorbs rounding to 4 decimals). */
export function inGamut(color: ColorValue): boolean {
  return rawSrgb(color).every((v) => v >= -1e-4 && v <= 1 + 1e-4);
}

const clip = (v: number): number => Math.min(1, Math.max(0, v));

/** sRGB, clipped to the gamut. */
export function toSrgb(color: ColorValue): Srgb {
  const [r, g, b] = rawSrgb(color).map(clip) as [number, number, number];
  return { r, g, b, alpha: alphaOf(color) };
}

/** Linear-light sRGB channels of a color (clipped). */
export function toLinear(color: ColorValue): [number, number, number] {
  const { r, g, b } = toSrgb(color);
  return [decode(r), decode(g), decode(b)];
}

/** OKLCH form of any color: components rounded to 4 decimals, hue 0 when achromatic. */
export function toOklch(color: ColorValue): ColorValue {
  if (color.colorSpace === 'oklch') return color;
  const [r, g, b] = color.components.map(decode) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, B);
  const achromatic = C < 1e-4;
  const H = achromatic ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  const result: ColorValue = {
    colorSpace: 'oklch',
    components: [round4(L), achromatic ? 0 : round4(C), round4(H)],
  };
  if (color.alpha !== undefined) result.alpha = color.alpha;
  return result;
}
