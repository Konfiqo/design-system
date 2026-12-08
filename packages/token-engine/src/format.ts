import { isRecord } from './json.js';
import type { TokenType } from './model.js';

/*
 * Konfiqo's CSS value formatting. The rules are fixed so that the default preset reproduces the
 * legacy theme strings byte for byte. Values must already be alias-free and validated.
 */

const num = (n: unknown): string => String(n);

function components(value: Record<string, unknown>): [number, number, number] {
  const c = value['components'];
  if (!Array.isArray(c)) return [0, 0, 0];
  const [a, b, d] = c as unknown[];
  return [Number(a), Number(b), Number(d)];
}

function formatColor(value: unknown): string {
  if (!isRecord(value)) return String(value);
  const [x, y, z] = components(value);
  const alpha = typeof value['alpha'] === 'number' ? value['alpha'] : undefined;
  const opaque = alpha === undefined || alpha === 1;
  if (value['colorSpace'] === 'oklch') {
    return opaque
      ? `oklch(${num(x)} ${num(y)} ${num(z)})`
      : `oklch(${num(x)} ${num(y)} ${num(z)} / ${num(Number((alpha * 100).toFixed(4)))}%)`;
  }
  const hex = value['hex'];
  if (typeof hex === 'string' && opaque) return hex.toLowerCase();
  const [r, g, b] = [x, y, z].map((c) => Math.round(c * 255));
  return alpha === undefined
    ? `rgb(${num(r)}, ${num(g)}, ${num(b)})`
    : `rgba(${num(r)}, ${num(g)}, ${num(b)}, ${num(alpha)})`;
}

/** `0` is unitless only for lengths: CSS `<time>` requires a unit (`0ms`). */
function formatMeasure(value: unknown, unitlessZero: boolean): string {
  if (!isRecord(value)) return String(value);
  const amount = value['value'];
  return amount === 0 && unitlessZero ? '0' : `${num(amount)}${String(value['unit'])}`;
}

function formatFontFamily(value: unknown): string {
  const names = Array.isArray(value) ? value : [value];
  return names
    .map((name) => (/\s/.test(String(name)) ? `"${String(name)}"` : String(name)))
    .join(', ');
}

function formatShadowLayer(layer: unknown): string {
  if (!isRecord(layer)) return String(layer);
  const spread = isRecord(layer['spread']) ? layer['spread']['value'] : 0;
  return [
    layer['inset'] === true ? 'inset' : undefined,
    formatMeasure(layer['offsetX'], true),
    formatMeasure(layer['offsetY'], true),
    formatMeasure(layer['blur'], true),
    spread === 0 ? undefined : formatMeasure(layer['spread'], true),
    formatColor(layer['color']),
  ]
    .filter((part): part is string => part !== undefined)
    .join(' ');
}

export function formatCssValue(type: TokenType, value: unknown): string {
  switch (type) {
    case 'color':
      return formatColor(value);
    case 'dimension':
      return formatMeasure(value, true);
    case 'duration':
      return formatMeasure(value, false);
    case 'cubicBezier':
      return `cubic-bezier(${(Array.isArray(value) ? value : []).map(num).join(', ')})`;
    case 'fontFamily':
      return formatFontFamily(value);
    case 'fontWeight':
    case 'number':
      return num(value);
    case 'shadow':
      return (Array.isArray(value) ? value : [value]).map(formatShadowLayer).join(', ');
  }
}
