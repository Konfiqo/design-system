import type { TokenType } from '../types.js';
import { isRecord, round4, splitTopLevel } from '../util.js';

/*
 * Parses a theme-document value into DTCG form. Accepts CSS strings or DTCG objects; anything
 * that is not one of the listed forms is rejected, so no free CSS text ever reaches output.
 */

export type ParseResult = { ok: true; value: unknown } | { ok: false; message: string };

const ok = (value: unknown): ParseResult => ({ ok: true, value });
const fail = (message: string): ParseResult => ({ ok: false, message });

const NUMBER = String.raw`[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?`;
const isNumberText = (text: string): boolean => new RegExp(`^${NUMBER}$`, 'i').test(text);

export interface ColorValue {
  colorSpace: 'oklch' | 'srgb';
  components: [number, number, number];
  alpha?: number;
  hex?: string;
}

const hex2 = (n: number): string =>
  Math.round(n * 255)
    .toString(16)
    .padStart(2, '0');

function srgb(
  r: number,
  g: number,
  b: number,
  alpha: number | undefined,
  hex: boolean,
): ColorValue {
  const color: ColorValue = { colorSpace: 'srgb', components: [round4(r), round4(g), round4(b)] };
  if (alpha !== undefined && alpha < 1) color.alpha = round4(alpha);
  else if (hex) color.hex = `#${hex2(r)}${hex2(g)}${hex2(b)}`;
  return color;
}

/** Number or percentage; `percentScale` is what 100% equals. */
function channel(text: string, percentScale: number): number | undefined {
  const percent = text.endsWith('%');
  const body = percent ? text.slice(0, -1) : text;
  if (!isNumberText(body)) return undefined;
  const n = Number(body);
  return percent ? (n / 100) * percentScale : n;
}

/** Splits `fn(a, b, c[, d])` or `fn(a b c[ / d])` into channel strings plus optional alpha. */
function functionArgs(text: string, names: readonly string[]): string[] | undefined {
  const match = /^([a-z-]+)\((.*)\)$/i.exec(text);
  if (!match || !names.includes((match[1] ?? '').toLowerCase())) return undefined;
  const inner = (match[2] ?? '').trim();
  if (inner.includes(',')) return inner.split(',').map((p) => p.trim());
  const [main = '', alpha] = inner.split('/').map((p) => p.trim());
  const parts = main.split(/\s+/).filter((p) => p !== '');
  return alpha === undefined ? parts : [...parts, alpha];
}

const inRange = (n: number | undefined, min: number, max: number): n is number =>
  n !== undefined && Number.isFinite(n) && n >= min && n <= max;

function parseAlpha(text: string | undefined): number | undefined | null {
  if (text === undefined) return undefined;
  const a = channel(text, 1);
  return inRange(a, 0, 1) ? a : null;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const k = (n: number): number => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number): number => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)];
}

function parseColorString(input: string): ColorValue | undefined {
  const text = input.trim();
  if (text.toLowerCase() === 'transparent') return srgb(0, 0, 0, 0, false);

  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(text)?.[1];
  if (hex !== undefined) {
    const full = hex.length <= 4 ? hex.replace(/./g, '$&$&') : hex;
    const [r, g, b, a] = [0, 2, 4, 6].map((i) => parseInt(full.slice(i, i + 2) || 'ff', 16) / 255);
    return srgb(r ?? 0, g ?? 0, b ?? 0, a, true);
  }

  const rgb = functionArgs(text, ['rgb', 'rgba']);
  if (rgb) {
    if (rgb.length < 3 || rgb.length > 4) return undefined;
    const [r, g, b] = rgb.slice(0, 3).map((c) => channel(c, 255));
    const alpha = parseAlpha(rgb[3]);
    if (!inRange(r, 0, 255) || !inRange(g, 0, 255) || !inRange(b, 0, 255) || alpha === null)
      return undefined;
    return srgb(r / 255, g / 255, b / 255, alpha, false);
  }

  const hsl = functionArgs(text, ['hsl', 'hsla']);
  if (hsl) {
    if (hsl.length < 3 || hsl.length > 4) return undefined;
    const h = channel((hsl[0] ?? '').replace(/deg$/i, ''), 360);
    const s = hsl[1]?.endsWith('%') ? channel(hsl[1], 1) : undefined;
    const l = hsl[2]?.endsWith('%') ? channel(hsl[2], 1) : undefined;
    const alpha = parseAlpha(hsl[3]);
    if (
      h === undefined ||
      !Number.isFinite(h) ||
      !inRange(s, 0, 1) ||
      !inRange(l, 0, 1) ||
      alpha === null
    )
      return undefined;
    const [r, g, b] = hslToRgb(((h % 360) + 360) % 360, s, l);
    return srgb(r, g, b, alpha, false);
  }

  const oklch = functionArgs(text, ['oklch']);
  if (oklch) {
    if (oklch.length < 3 || oklch.length > 4 || text.includes(',')) return undefined;
    const l = channel(oklch[0] ?? '', 1);
    const c = channel(oklch[1] ?? '', 0.4);
    const hText = (oklch[2] ?? '').replace(/deg$/i, '');
    const h = hText === 'none' ? 0 : channel(hText, 360);
    const alpha = parseAlpha(oklch[3]);
    if (
      !inRange(l, 0, 1) ||
      !inRange(c, 0, 0.5) ||
      h === undefined ||
      !Number.isFinite(h) ||
      alpha === null
    )
      return undefined;
    const color: ColorValue = {
      colorSpace: 'oklch',
      components: [round4(l), round4(c), round4(h)],
    };
    if (alpha !== undefined && alpha < 1) color.alpha = round4(alpha);
    return color;
  }
  return undefined;
}

function parseColorObject(input: Record<string, unknown>): ColorValue | undefined {
  const { colorSpace, components, alpha, hex } = input;
  if (colorSpace !== 'oklch' && colorSpace !== 'srgb') return undefined;
  if (!Array.isArray(components) || components.length !== 3) return undefined;
  const [a, b, c] = components as unknown[];
  if (typeof a !== 'number' || typeof b !== 'number' || typeof c !== 'number') return undefined;
  const valid =
    colorSpace === 'srgb'
      ? inRange(a, 0, 1) && inRange(b, 0, 1) && inRange(c, 0, 1)
      : inRange(a, 0, 1) && inRange(b, 0, 0.5) && inRange(c, 0, 360);
  if (!valid) return undefined;
  if (alpha !== undefined && !(typeof alpha === 'number' && inRange(alpha, 0, 1))) return undefined;
  const color: ColorValue = { colorSpace, components: [a, b, c] };
  if (alpha !== undefined) color.alpha = alpha;
  if (hex !== undefined) {
    // A hex fallback must describe the same color, since CSS output prefers it.
    const expected = colorSpace === 'srgb' ? `#${hex2(a)}${hex2(b)}${hex2(c)}` : undefined;
    if (typeof hex !== 'string' || hex.toLowerCase() !== expected) return undefined;
    color.hex = expected;
  }
  return color;
}

export function parseColor(input: unknown): ColorValue | undefined {
  if (typeof input === 'string') return parseColorString(input);
  if (isRecord(input)) return parseColorObject(input);
  return undefined;
}

interface Measure {
  value: number;
  unit: string;
}

function parseMeasure(
  input: unknown,
  units: readonly string[],
  zeroUnit?: string,
): Measure | undefined {
  if (input === 0 && zeroUnit !== undefined) return { value: 0, unit: zeroUnit };
  if (isRecord(input)) {
    const { value, unit } = input;
    return typeof value === 'number' &&
      Number.isFinite(value) &&
      typeof unit === 'string' &&
      units.includes(unit)
      ? { value, unit }
      : undefined;
  }
  if (typeof input !== 'string') return undefined;
  const text = input.trim();
  if (text === '0' && zeroUnit !== undefined) return { value: 0, unit: zeroUnit };
  const match = new RegExp(`^(${NUMBER})(${units.join('|')})$`, 'i').exec(text);
  if (!match) return undefined;
  const value = Number(match[1]);
  return Number.isFinite(value) ? { value, unit: (match[2] ?? '').toLowerCase() } : undefined;
}

const parseDimension = (input: unknown): Measure | undefined =>
  parseMeasure(input, ['px', 'rem'], 'px');

function parseDuration(input: unknown): Measure | undefined {
  const m = parseMeasure(input, ['ms', 's']);
  if (!m || m.value < 0) return undefined;
  return m.unit === 's' ? { value: round4(m.value * 1000), unit: 'ms' } : m;
}

function parseCubicBezier(input: unknown): number[] | undefined {
  let values: unknown[] | undefined;
  if (Array.isArray(input)) values = input;
  else if (typeof input === 'string') {
    const args = functionArgs(input.trim(), ['cubic-bezier']);
    values = args?.map((a) => (isNumberText(a) ? Number(a) : NaN));
  }
  if (values?.length !== 4) return undefined;
  if (!values.every((v): v is number => typeof v === 'number' && Number.isFinite(v)))
    return undefined;
  const [x1, , x2] = values;
  return inRange(x1, 0, 1) && inRange(x2, 0, 1) ? values : undefined;
}

const FONT_NAME = /^[A-Za-z0-9][A-Za-z0-9 _-]*$/;

function parseFontFamily(input: unknown): string[] | undefined {
  const raw =
    typeof input === 'string' ? input.split(',') : Array.isArray(input) ? input : undefined;
  if (!raw || raw.length === 0) return undefined;
  const names: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') return undefined;
    const trimmed = item.trim();
    const unquoted = /^(["'])(.*)\1$/.exec(trimmed)?.[2] ?? trimmed;
    if (!FONT_NAME.test(unquoted)) return undefined;
    names.push(unquoted);
  }
  return names;
}

/** More layers than any real elevation needs; bounds hostile input. */
export const MAX_SHADOW_LAYERS = 8;

function parseShadowLayer(input: unknown): Record<string, unknown> | undefined {
  if (isRecord(input)) {
    const color = parseColor(input['color']);
    const [offsetX, offsetY, blur] = ['offsetX', 'offsetY', 'blur'].map((k) =>
      parseDimension(input[k]),
    );
    const spread =
      input['spread'] === undefined ? { value: 0, unit: 'px' } : parseDimension(input['spread']);
    if (!color || !offsetX || !offsetY || !blur || !spread || blur.value < 0) return undefined;
    if (input['inset'] !== undefined && typeof input['inset'] !== 'boolean') return undefined;
    return {
      color,
      offsetX,
      offsetY,
      blur,
      spread,
      ...(input['inset'] === true ? { inset: true } : {}),
    };
  }
  if (typeof input !== 'string') return undefined;
  const parts = splitTopLevel(input, ' ');
  const inset = parts[0]?.toLowerCase() === 'inset';
  const rest = inset ? parts.slice(1) : parts;
  const lengths = rest.map(parseDimension);
  const colorIndex = lengths.findIndex((l) => l === undefined);
  if (colorIndex === -1 || colorIndex !== rest.length - 1) return undefined;
  const color = parseColor(rest[colorIndex]);
  const measures = lengths.slice(0, colorIndex) as Measure[];
  if (!color || measures.length < 2 || measures.length > 4) return undefined;
  const zero = { value: 0, unit: 'px' };
  const [offsetX, offsetY, blur = zero, spread = zero] = measures;
  if (blur.value < 0) return undefined;
  return { color, offsetX, offsetY, blur, spread, ...(inset ? { inset: true } : {}) };
}

function parseShadow(input: unknown): Record<string, unknown>[] | undefined {
  const layers =
    typeof input === 'string' ? splitTopLevel(input, ',') : Array.isArray(input) ? input : [input];
  if (layers.length === 0 || layers.length > MAX_SHADOW_LAYERS) return undefined;
  const parsed = layers.map(parseShadowLayer);
  return parsed.every((l): l is Record<string, unknown> => l !== undefined) ? parsed : undefined;
}

function parseNumber(input: unknown): number | undefined {
  if (typeof input === 'number') return Number.isFinite(input) ? input : undefined;
  if (typeof input !== 'string' || !isNumberText(input.trim())) return undefined;
  const n = Number(input);
  return Number.isFinite(n) ? n : undefined;
}

const EXPECTED: Record<TokenType, string> = {
  color: 'a color: #rrggbb, rgb(), hsl(), oklch() or transparent',
  dimension: 'a length in px or rem',
  duration: 'a duration in ms or s',
  cubicBezier: 'cubic-bezier(x1, y1, x2, y2) with x1 and x2 between 0 and 1',
  fontFamily: 'a comma-separated list of font names',
  fontWeight: 'a font weight from 1 to 1000',
  number: 'a number',
  shadow:
    'a shadow: [inset] x y [blur [spread]] color (blur ≥ 0), at most 8 layers separated by commas',
};

export function parseValue(type: TokenType, input: unknown): ParseResult {
  let value: unknown;
  switch (type) {
    case 'color':
      value = parseColor(input);
      break;
    case 'dimension':
      value = parseDimension(input);
      break;
    case 'duration':
      value = parseDuration(input);
      break;
    case 'cubicBezier':
      value = parseCubicBezier(input);
      break;
    case 'fontFamily':
      value = parseFontFamily(input);
      break;
    case 'fontWeight': {
      const n = parseNumber(input);
      value = n !== undefined && Number.isInteger(n) && n >= 1 && n <= 1000 ? n : undefined;
      break;
    }
    case 'number':
      value = parseNumber(input);
      break;
    case 'shadow':
      value = parseShadow(input);
      break;
  }
  return value === undefined ? fail(`expected ${EXPECTED[type]}`) : ok(value);
}
