import { describe, expect, it } from 'vitest';
import { contrastRatio } from './color/contrast.js';
import { NEUTRAL_NAMES } from './color/ramp.js';
import { checkContrast, newContrastFailures } from './contrast.js';
import { PRESET_IDS, presetTokens } from './data.js';
import { validateThemeDocument } from './document/validate.js';
import { resolveTheme } from './resolve/resolve.js';
import { formatValue } from './value/format.js';
import type { ColorValue } from './value/parse.js';

const doc = { schemaVersion: 1, name: 'Test', preset: 'default' } as const;

describe('a document that validates always loads again', () => {
  it.each([
    ['infinite length', { overrides: { shared: { 'radius.base': '1e999px' } } }],
    ['infinite duration', { overrides: { shared: { 'motion.duration.base': '1e999s' } } }],
    ['infinite shadow offset', { overrides: { dark: { 'shadow.card': '0 1e999px 2px #000' } } }],
    [
      'srgb object out of range',
      {
        overrides: {
          light: { 'color.text.default': { colorSpace: 'srgb', components: [5, -3, 0] } },
        },
      },
    ],
    [
      'oklch object out of range',
      {
        overrides: {
          light: { 'color.text.default': { colorSpace: 'oklch', components: [5, -1, 99999] } },
        },
      },
    ],
    [
      'brand object with huge chroma',
      { brand: { primary: { colorSpace: 'oklch', components: [0.7, 3, 145] } } },
    ],
    [
      'hex that contradicts components',
      {
        overrides: {
          light: {
            'color.text.default': { colorSpace: 'srgb', components: [0, 0, 0], hex: '#ffffff' },
          },
        },
      },
    ],
    ['negative radius', { overrides: { shared: { 'radius.base': '-5px' } } }],
    ['negative shadow blur', { overrides: { dark: { 'shadow.card': '0 1px -2px #000' } } }],
  ])('%s is rejected', (_name, extra) => {
    expect(validateThemeDocument({ ...doc, ...extra }).ok).toBe(false);
  });

  it('accepted documents re-validate to themselves and resolve', () => {
    const accepted = [
      { overrides: { shared: { 'radius.base': '0', 'motion.hover-lift': '-4px' } } },
      {
        overrides: {
          light: { 'color.text.default': { colorSpace: 'oklch', components: [0.2, 0.01, 360] } },
        },
      },
      { overrides: { dark: { 'shadow.card': 'inset 0 0 0 -1px rgba(0,0,0,0.5)' } } },
      { brand: { primary: '#AABBCC', accent: 'hsl(30 80% 50%)' } },
    ];
    for (const extra of accepted) {
      const first = validateThemeDocument({ ...doc, ...extra });
      expect(first.ok, JSON.stringify(extra)).toBe(true);
      if (!first.ok) continue;
      expect(validateThemeDocument(first.document)).toEqual(first);
      expect(() => resolveTheme(first.document)).not.toThrow();
    }
  });
});

describe('hostile sizes', () => {
  it('caps the number of issues', () => {
    const light = Object.fromEntries(
      Array.from({ length: 1000 }, (_, i) => [`color.nope${String(i)}`, '#000']),
    );
    const result = validateThemeDocument({ ...doc, overrides: { light } });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.issues).toHaveLength(51);
    expect(result.issues[50]).toEqual({
      path: '',
      message: 'too many issues; showing the first 50',
    });
  });

  it('caps shadow layers at 8', () => {
    const shadow = Array.from({ length: 9 }, () => '0 1px 2px #000').join(', ');
    expect(
      validateThemeDocument({ ...doc, overrides: { dark: { 'shadow.card': shadow } } }).ok,
    ).toBe(false);
  });
});

describe('preset data', () => {
  it('rejects inherited object keys as preset ids', () => {
    for (const id of ['toString', '__proto__', 'hasOwnProperty'])
      expect(() => presetTokens(id)).toThrow(RangeError);
  });

  it('is frozen, so a consumer cannot corrupt later resolutions', () => {
    const token = presetTokens('default').light['color.text.default'];
    expect(Object.isFrozen(token)).toBe(true);
    expect(Object.isFrozen(token?.value)).toBe(true);
    expect(Object.isFrozen(resolveTheme(doc).light)).toBe(true);
  });
});

describe('contrast correctness', () => {
  it('a ratio just under 4.5 fails even though it rounds to 4.5', () => {
    // Grays on the 4-decimal grid the parser keeps; pick one whose exact ratio is just below 4.5.
    const white: ColorValue = { colorSpace: 'srgb', components: [1, 1, 1] };
    let hi = 0;
    for (let step = 5000; step <= 6000; step++) {
      const ratio = contrastRatio({ colorSpace: 'oklch', components: [step / 10000, 0, 0] }, white);
      if (ratio < 4.5 && ratio >= 4.495) hi = step / 10000;
    }
    expect(hi).toBeGreaterThan(0);
    const gray: ColorValue = { colorSpace: 'oklch', components: [hi, 0, 0] };
    const ratio = contrastRatio(gray, { colorSpace: 'srgb', components: [1, 1, 1] });
    expect(ratio).toBeLessThan(4.5);
    expect(Math.round(ratio * 100) / 100).toBe(4.5);
    const theme = resolveTheme({
      ...doc,
      overrides: { light: { 'color.text.muted': formatValue('color', gray) } },
    });
    const result = checkContrast(theme).find(
      (r) =>
        r.mode === 'light' && r.text === 'color.text.muted' && r.surface === 'color.surface.canvas',
    );
    expect(result?.pass).toBe(false);
  });

  it('measures translucent dark surfaces over the dark canvas', () => {
    const theme = resolveTheme({
      ...doc,
      overrides: {
        dark: {
          'color.status.success.bg': 'rgb(34 197 94 / 15%)',
          'color.status.success.text': '#86efac',
        },
      },
    });
    const result = checkContrast(theme).find(
      (r) => r.mode === 'dark' && r.text === 'color.status.success.text',
    );
    expect(result?.ratio).toBeGreaterThan(10);
    expect(result?.pass).toBe(true);
  });
});

describe('brand.neutral', () => {
  it('recolors the whole sidebar, including the active item', () => {
    const theme = resolveTheme({ ...doc, preset: 'midnight-ocean', brand: { neutral: 'slate' } });
    for (const mode of ['light', 'dark'] as const) {
      const ratio = contrastRatio(
        theme[mode]['sidebar.on-accent']?.value as ColorValue,
        theme[mode]['sidebar.accent']?.value as ColorValue,
      );
      expect(ratio, mode).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('never introduces a contrast failure on any preset', () => {
    for (const preset of PRESET_IDS) {
      const baseline = checkContrast(presetTokens(preset));
      for (const neutral of NEUTRAL_NAMES) {
        const after = checkContrast(resolveTheme({ ...doc, preset, brand: { neutral } }));
        expect(newContrastFailures(baseline, after), `${preset} + ${neutral}`).toEqual([]);
      }
    }
  });
});
