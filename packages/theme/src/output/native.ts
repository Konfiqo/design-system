import { toSrgb } from '../color/convert.js';
import type { NativeTheme } from '../generated/data.js';
import type { DataToken, Mode, NativeShadow, ThemeTokens } from '../types.js';
import { isRecord, round4 } from '../util.js';
import type { ColorValue } from '../value/parse.js';

/** Root font size used to turn rem into React Native density-independent pixels. */
export const REM_PX = 16;

/** React Native color: `#rrggbb` when opaque, otherwise `rgba(r, g, b, a)`. */
export function nativeColor(value: unknown): string {
  const { r, g, b, alpha } = toSrgb(value as ColorValue);
  const [R, G, B] = [r, g, b].map((c) => Math.round(c * 255)) as [number, number, number];
  if (alpha >= 1) return `#${[R, G, B].map((c) => c.toString(16).padStart(2, '0')).join('')}`;
  return `rgba(${String(R)}, ${String(G)}, ${String(B)}, ${String(round4(alpha))})`;
}

const measure = (value: unknown): number => {
  if (!isRecord(value)) return 0;
  const n = Number(value['value']);
  const unit = value['unit'];
  return unit === 'rem' ? round4(n * REM_PX) : unit === 's' ? n * 1000 : n;
};

function shadow(value: unknown): NativeShadow[] {
  return (Array.isArray(value) ? value : [value]).filter(isRecord).map((layer) => ({
    color: nativeColor(layer['color']),
    offset: { width: measure(layer['offsetX']), height: measure(layer['offsetY']) },
    radius: measure(layer['blur']),
    spread: measure(layer['spread']),
    ...(layer['inset'] === true ? { inset: true as const } : {}),
  }));
}

function nativeValue(token: DataToken): unknown {
  switch (token.type) {
    case 'color':
      return nativeColor(token.value);
    case 'dimension':
    case 'duration':
      return measure(token.value);
    case 'cubicBezier':
      return token.value;
    case 'fontFamily':
      return Array.isArray(token.value) ? String(token.value[0]) : String(token.value);
    case 'fontWeight':
    case 'number':
      return Number(token.value);
    case 'shadow':
      return shadow(token.value);
  }
}

/** One mode of the theme for React Native, nested by token path (`theme.color.action.primary`). */
export function toNativeTheme(theme: ThemeTokens, mode: Mode): NativeTheme {
  const root: Record<string, unknown> = {};
  for (const [path, token] of Object.entries({ ...theme.shared, ...theme[mode] })) {
    const segments = path.split('.');
    let node = root;
    for (const segment of segments.slice(0, -1)) {
      const next = node[segment];
      node = isRecord(next) ? next : (node[segment] = {});
    }
    node[segments[segments.length - 1] ?? ''] = nativeValue(token);
  }
  return root as unknown as NativeTheme;
}
