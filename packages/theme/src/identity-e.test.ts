import { describe, expect, it } from 'vitest';
import { checkContrast, pairContrast } from './contrast.js';
import { toOklch, toSrgb } from './color/convert.js';
import { DEFAULT_PRESET, PRESET_IDS, presetTokens } from './data.js';
import { SANS_FONTS } from './document/fonts.js';
import type { ThemeDocument } from './document/schema.js';
import { toCssVariables } from './output/css.js';
import { resolveTheme } from './resolve/resolve.js';
import { MODES, type Mode, type ThemeTokens } from './types.js';
import { parseColor, type ColorValue } from './value/parse.js';

/* Visual identity E ("spatial glass") is the base of every preset and tenant theme. */

const doc = (extra: Partial<ThemeDocument> = {}): ThemeDocument => ({
  schemaVersion: 1,
  name: 'Test',
  preset: DEFAULT_PRESET,
  ...extra,
});

const hex = (color: ColorValue): string => {
  const { r, g, b } = toSrgb(color);
  return `#${[r, g, b]
    .map((v) =>
      Math.round(v * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`;
};
const colorOf = (theme: ThemeTokens, mode: Mode, path: string): ColorValue => {
  const value = theme[mode][path]?.value as ColorValue | undefined;
  if (!value) throw new Error(`${mode} ${path} missing`);
  return value;
};
const parsed = (text: string): ColorValue => {
  const value = parseColor(text);
  if (!value) throw new Error(`not a color: ${text}`);
  return value;
};
const hueOf = (color: ColorValue): number => toOklch(color).components[2];
const chromaOf = (color: ColorValue): number => toOklch(color).components[1];
const hueDistance = (a: number, b: number): number => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};
const rem = (theme: ThemeTokens, path: string): number => {
  const { value, unit } = theme.shared[path]?.value as { value: number; unit: string };
  return unit === 'px' ? value / 16 : value;
};

const LIGHT_CHART = ['#4f6bed', '#0e9f8a', '#d9622b', '#9a5bd6'];
const DARK_CHART = ['#7189f7', '#22a891', '#dc7638', '#a874e0'];

describe('identity E base tokens', () => {
  it('the default preset uses Manrope, a 14px base radius and the E chart palettes', () => {
    const theme = resolveTheme(doc());
    const light = toCssVariables(theme, 'light');
    expect(light['--ds-font-family-sans']).toMatch(/^Manrope\b/);
    expect(light['--ds-radius-base']).toBe('0.875rem');
    const chart = (mode: Mode) =>
      [1, 2, 3, 4].map((n) => hex(colorOf(theme, mode, `color.chart.${String(n)}`)));
    expect(chart('light')).toEqual(LIGHT_CHART);
    expect(chart('dark')).toEqual(DARK_CHART);
  });

  it('defines the E radius scale (control 14, item 12, popover 18, card 24, layer 28, pill)', () => {
    const base = presetTokens(DEFAULT_PRESET);
    expect(rem(base, 'radius.control')).toBe(0.875);
    expect(rem(base, 'radius.item')).toBe(0.75);
    expect(rem(base, 'radius.popover')).toBe(1.125);
    expect(rem(base, 'radius.card')).toBe(1.5);
    expect(rem(base, 'radius.layer')).toBe(1.75);
    expect(rem(base, 'radius.pill')).toBeGreaterThanOrEqual(999 / 16);
  });

  it('no preset overrides radius.base: shape is identity', () => {
    const base = presetTokens(DEFAULT_PRESET).shared['radius.base'];
    for (const id of PRESET_IDS) expect(presetTokens(id).shared['radius.base'], id).toEqual(base);
  });

  it('a tenant radius scales every component radius from radius.base', () => {
    const sm = resolveTheme(doc({ shape: { radius: 'sm' } }));
    const ratio = rem(sm, 'radius.base') / 0.875;
    expect(rem(sm, 'radius.control')).toBeCloseTo(0.875 * ratio, 4);
    expect(rem(sm, 'radius.card')).toBeCloseTo(1.5 * ratio, 4);
    expect(rem(sm, 'radius.layer')).toBeCloseTo(1.75 * ratio, 4);
    const none = resolveTheme(doc({ shape: { radius: 'none' } }));
    expect(rem(none, 'radius.card')).toBe(0);
    const overridden = resolveTheme(doc({ overrides: { shared: { 'radius.base': '0.4375rem' } } }));
    expect(rem(overridden, 'radius.card')).toBeCloseTo(0.75, 4);
  });

  it('Manrope is an offered font', () => {
    expect(SANS_FONTS).toContain('Manrope');
  });
});

describe('ambient fields from brand inputs', () => {
  const primaries = ['#e11d48', '#ff00ff', '#00ff00', '#0f172a', '#fde047', '#4f46e5'];

  it('ambient 1 follows the primary hue at low chroma; ambient 2 rotates it 150°', () => {
    for (const primary of primaries) {
      const theme = resolveTheme(doc({ brand: { primary } }));
      const hue = hueOf(parsed(primary));
      for (const mode of MODES) {
        const a1 = colorOf(theme, mode, 'color.ambient.1');
        const a2 = colorOf(theme, mode, 'color.ambient.2');
        expect(chromaOf(a1), `${primary} ${mode} ambient.1 chroma`).toBeLessThanOrEqual(0.08);
        expect(chromaOf(a2), `${primary} ${mode} ambient.2 chroma`).toBeLessThanOrEqual(0.08);
        if (chromaOf(a1) > 0.01) expect(hueDistance(hueOf(a1), hue)).toBeLessThanOrEqual(15);
        if (chromaOf(a2) > 0.01)
          expect(hueDistance(hueOf(a2), (hue + 150) % 360)).toBeLessThanOrEqual(1);
      }
    }
  });

  it('#e11d48 gives a calm rose field in light and a deep one in dark', () => {
    const theme = resolveTheme(doc({ brand: { primary: '#e11d48' } }));
    const light = toOklch(colorOf(theme, 'light', 'color.ambient.1')).components;
    const dark = toOklch(colorOf(theme, 'dark', 'color.ambient.1')).components;
    expect(light[0]).toBeGreaterThan(0.8);
    expect(dark[0]).toBeLessThan(0.5);
    expect(hueDistance(light[2], 17.58)).toBeLessThanOrEqual(15);
  });

  it('a brand accent drives ambient 2', () => {
    const theme = resolveTheme(doc({ brand: { primary: '#e11d48', accent: '#14b8a6' } }));
    const hue = hueOf(parsed('#14b8a6'));
    for (const mode of MODES) {
      const a2 = colorOf(theme, mode, 'color.ambient.2');
      expect(hueDistance(hueOf(a2), hue)).toBeLessThanOrEqual(1);
      expect(chromaOf(a2)).toBeLessThanOrEqual(0.08);
    }
  });
});

describe('identity E contrast', () => {
  const BODY_PAIRS = [
    'color.text.default on color.surface.canvas',
    'color.text.on-card on color.surface.card',
    'color.text.default on color.surface.glass',
    'color.text.default on color.surface.glass-strong',
    'color.text.muted on color.surface.card',
    'color.text.default on color.ambient.1',
    'color.text.muted on color.ambient.1',
  ];

  it('every preset checks body text on canvas, card, glass and ambient, and passes AA', () => {
    for (const id of PRESET_IDS) {
      const results = checkContrast(presetTokens(id));
      for (const mode of MODES) {
        const seen = results.filter((r) => r.mode === mode).map((r) => `${r.text} on ${r.surface}`);
        for (const pair of BODY_PAIRS) expect(seen, `${id} ${mode}`).toContain(pair);
      }
      const failing = results
        .filter((r) => !r.pass)
        .map((r) => `${r.mode} ${r.text} on ${r.surface}: ${String(r.ratio)}`);
      expect(failing, id).toEqual([]);
    }
  });

  /*
   * Components draw focus as a solid ring in `color.action.accent` (2px at a 2px offset) with
   * the soft `color.focus.ring` halo outside it. The solid ring is a non-text indicator: it needs
   * 3:1 against every surface it sits on (WCAG 1.4.11).
   */
  const RING_SURFACES = [
    'color.surface.canvas',
    'color.surface.card',
    'color.surface.subtle',
    'color.surface.glass',
    'color.surface.glass-strong',
  ];

  it('the solid focus ring has 3:1 on canvas, card and glass in every preset and mode', () => {
    const failing: string[] = [];
    for (const id of PRESET_IDS) {
      const theme = presetTokens(id);
      for (const mode of MODES) {
        const tokens = { ...theme.shared, ...theme[mode] };
        for (const surface of RING_SURFACES) {
          const ratio = pairContrast(tokens, mode, 'color.action.accent', surface);
          if (ratio === undefined || ratio < 3)
            failing.push(`${id} ${mode} ${surface}: ${String(ratio)}`);
        }
      }
    }
    expect(failing).toEqual([]);
  });

  it('the focus ring width is 2px at a 2px offset', () => {
    const theme = resolveTheme(doc());
    const css = toCssVariables(theme, 'light');
    expect(css['--ds-focus-ring-width']).toBe('2px');
    expect(css['--ds-focus-ring-offset']).toBe('2px');
  });

  const RING_PAIRS = ['color.surface.canvas', 'color.surface.card', 'color.surface.glass'];

  it('checkContrast reports the solid focus ring on canvas, card and glass at 3:1', () => {
    const results = checkContrast(presetTokens(DEFAULT_PRESET));
    for (const mode of MODES) {
      for (const surface of RING_PAIRS) {
        const r = results.find(
          (x) => x.mode === mode && x.text === 'color.focus.solid' && x.surface === surface,
        );
        expect(r, `${mode} ${surface}`).toMatchObject({ required: 3, pass: true });
      }
    }
  });

  it('the focus ring follows the accent in presets', () => {
    for (const id of PRESET_IDS) {
      const theme = resolveTheme(doc({ preset: id }));
      for (const mode of MODES)
        expect(hex(colorOf(theme, mode, 'color.focus.solid')), `${id} ${mode}`).toBe(
          hex(colorOf(theme, mode, 'color.action.accent')),
        );
    }
  });

  it.each([
    ['primary', { primary: '#f5c518' }],
    ['accent', { accent: '#f5c518' }],
    ['primary and accent', { primary: '#fef08a', accent: '#f5c518' }],
    ['white primary', { primary: '#ffffff' }],
    ['ink primary', { primary: '#0b0f18' }],
  ])('a pale %s never gives an invisible focus ring', (_, brand) => {
    const theme = resolveTheme(doc({ brand }));
    for (const mode of MODES) {
      const tokens = { ...theme.shared, ...theme[mode] };
      for (const surface of ['color.surface.canvas', 'color.surface.card']) {
        const ratio = pairContrast(tokens, mode, 'color.focus.solid', surface) ?? 0;
        expect(ratio, `${mode} ${surface}`).toBeGreaterThanOrEqual(3);
      }
    }
    const failing = checkContrast(theme).filter(
      (r) => r.text === 'color.focus.solid' && r.surface !== 'color.surface.glass' && !r.pass,
    );
    expect(failing).toEqual([]);
  });

  it('a #f5c518 accent falls back to the primary (or ink) only where it fails', () => {
    const theme = resolveTheme(doc({ brand: { primary: '#f5c518' } }));
    // Light: yellow on a light canvas fails, so the ring is not the accent.
    expect(hex(colorOf(theme, 'light', 'color.focus.solid'))).not.toBe(
      hex(colorOf(theme, 'light', 'color.action.accent')),
    );
    // Dark: the yellow passes on the dark canvas and card, so it stays the accent.
    expect(hex(colorOf(theme, 'dark', 'color.focus.solid'))).toBe(
      hex(colorOf(theme, 'dark', 'color.action.accent')),
    );
  });
});
