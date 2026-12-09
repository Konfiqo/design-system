import { describe, expect, it } from 'vitest';
import { toOklch } from '../color/convert.js';
import type { ColorValue } from '../value/parse.js';
import { legacyFixture, rowOf, type LegacyVariables } from '../../test/legacy-rows.js';
import {
  applyLegacyEditToDocument,
  compareLegacyConversion,
  fromLegacyTheme,
  resolveTheme,
  toCssVariables,
  validateThemeDocument,
  type LegacyTheme,
} from '../index.js';

const legacyDefault = legacyFixture('legacy-default.json') as LegacyVariables;
const presets = (
  legacyFixture('legacy-presets.json') as { presets: Record<string, LegacyVariables> }
).presets;
const corrections = (
  legacyFixture('contrast-corrections.json') as {
    corrections: {
      preset: string;
      mode: 'light' | 'dark';
      variable: string;
      legacy: string;
      corrected: string;
    }[];
  }
).corrections;

const row = (): LegacyTheme => rowOf(legacyDefault);
const losslessBothModes = (theme: LegacyTheme) => {
  const { document, lossless, notes } = fromLegacyTheme(theme, 'Acme');
  expect(notes.filter((n) => n.lossy)).toEqual([]);
  expect(compareLegacyConversion(theme, document)).toEqual([]);
  expect(lossless).toBe(true);
  return document;
};

describe('fromLegacyTheme', () => {
  it('the legacy default row converts to the default preset with no overrides', () => {
    const document = losslessBothModes(row());
    expect(document.preset).toBe('default');
    expect(document.overrides).toBeUndefined();
    expect(document.brand).toBeUndefined();
  });

  it.each(Object.keys(presets))(
    'legacy preset %s converts to its own preset with no overrides, and resolves to the corrected values',
    (id) => {
      const vars = presets[id];
      if (!vars) throw new Error(id);
      const theme = rowOf({
        root: { ...legacyDefault.root, ...vars.root },
        light: vars.light,
        dark: vars.dark,
      });
      const document = losslessBothModes(theme);
      expect(document.preset).toBe(id);
      expect(document.overrides).toBeUndefined();
      const resolved = resolveTheme(document);
      for (const c of corrections.filter((x) => x.preset === id)) {
        expect(toCssVariables(resolved, c.mode)[c.variable], `${c.mode} ${c.variable}`).toBe(
          c.corrected,
        );
      }
    },
  );

  it("a corrected variable the tenant had changed keeps the tenant's value", () => {
    const theme = row();
    theme.lightColors.mutedForeground = 'oklch(0.3 0 0)';
    const document = losslessBothModes(theme);
    expect(toCssVariables(resolveTheme(document), 'light')['--muted-foreground']).toBe(
      'oklch(0.3 0 0)',
    );
  });

  it('a row with an edited primary converts losslessly and sets the brand primary', () => {
    const theme = row();
    theme.lightColors.primary = 'oklch(0.55 0.2 260)';
    theme.darkColors.primary = 'oklch(0.65 0.2 260)';
    const document = losslessBothModes(theme);
    expect(document.brand?.primary).toBe('oklch(0.55 0.2 260)');
  });

  it('hex, rgb, hsl and named colors convert losslessly', () => {
    const theme = row();
    theme.lightColors.background = '#FAFAFA';
    theme.lightColors.card = 'rgb(255, 250, 240)';
    theme.darkColors.card = 'hsl(220 15% 12%)';
    theme.lightColors.border = 'gainsboro';
    theme.darkColors.statusInfoBg = '#17255480';
    losslessBothModes(theme);
  });

  it('named colors inside a shadow convert losslessly', () => {
    const theme = row();
    theme.darkColors.shadowElevated = '0 0 0 1px white, 0 2px 4px Black';
    theme.lightColors.shadowCard = '0 1px 2px rgba(0, 0, 0, 0.1)';
    losslessBothModes(theme);
  });

  it.each(['#4f46e5cc', 'transparent', 'rgba(79, 70, 229, 0.9)'])(
    'a see-through light primary (%s) converts without throwing',
    (primary) => {
      const theme = row();
      theme.lightColors.primary = primary;
      const { document, notes } = fromLegacyTheme(theme, 'Acme');
      expect(compareLegacyConversion(theme, document)).toEqual([]);
      // Kept as stored; over the identity E canvas its button text may fall below AA, which is
      // reported rather than changed.
      expect(notes.filter((n) => n.lossy && !n.path.startsWith('/contrast/'))).toEqual([]);
    },
  );

  it('the keyword values the old editor accepted convert losslessly', () => {
    const theme = row();
    theme.lightColors.shadowCard = 'none';
    theme.darkColors.shadowElevated = 'None';
    theme.motion = { ...theme.motion, motionEasing: 'ease-in-out' };
    losslessBothModes(theme);
    for (const easing of ['ease', 'ease-in', 'ease-out', 'linear']) {
      losslessBothModes({ ...row(), motion: { ...row().motion, motionEasing: easing } });
    }
  });

  it('an unparseable value is a lossy note, not an exception', () => {
    const theme = row();
    theme.lightColors.border = 'var(--x)';
    const { lossless, notes } = fromLegacyTheme(theme, 'Acme');
    expect(lossless).toBe(false);
    expect(notes).toContainEqual(expect.objectContaining({ lossy: true, path: '/light/--border' }));
  });

  it('11 chart colors → lossy note', () => {
    const theme = row();
    theme.lightColors.chartColors = Array.from({ length: 11 }, () => '#123456');
    const { lossless, notes } = fromLegacyTheme(theme, 'Acme');
    expect(lossless).toBe(false);
    expect(notes).toContainEqual(
      expect.objectContaining({ lossy: true, path: '/light/--chart-11' }),
    );
  });

  it("fontFamily 'Inter' (the old default) → preset font; 'ui-monospace' mono → non-lossy note", () => {
    const { document, notes, lossless } = fromLegacyTheme(row(), 'Acme');
    expect(document.typography).toBeUndefined();
    expect(toCssVariables(resolveTheme(document), 'light')['--ds-font-family-sans']).toMatch(
      /^Manrope,/,
    );
    expect(notes).toContainEqual(
      expect.objectContaining({ path: '/fontFamilyMono', lossy: false }),
    );
    expect(lossless).toBe(true);
  });

  it('null shadows, empty chartColors, null radius and motion convert losslessly', () => {
    const theme = row();
    for (const palette of [theme.lightColors, theme.darkColors]) {
      palette.shadowCard = null;
      palette.shadowElevated = null;
      palette.chartColors = [];
    }
    theme.radius = null;
    theme.motion = null;
    theme.motionLevel = null;
    theme.fontFamily = null;
    losslessBothModes(theme);
  });

  it('motion level none with legacy durations keeps the durations', () => {
    const theme = row();
    theme.motionLevel = 'none';
    const document = losslessBothModes(theme);
    expect(document.motion?.level).toBe('none');
  });

  it('a name longer than 80 characters is shortened with a note', () => {
    const { document, notes } = fromLegacyTheme(row(), 'x'.repeat(100));
    expect(document.name).toHaveLength(80);
    expect(notes).toContainEqual(expect.objectContaining({ path: '/name', lossy: false }));
  });

  it('the produced document passes validateThemeDocument', () => {
    const theme = row();
    theme.lightColors.card = 'rgb(255, 250, 240)';
    theme.radius = 0.25;
    expect(validateThemeDocument(fromLegacyTheme(theme, 'Acme').document).ok).toBe(true);
  });

  it('deterministic: converting the same row twice gives deep-equal documents', () => {
    const theme = row();
    theme.lightColors.accent = '#eeeeff';
    expect(fromLegacyTheme(theme, 'Acme')).toEqual(fromLegacyTheme(theme, 'Acme'));
  });
});

describe('fromLegacyTheme never throws for row content', () => {
  const odd = [
    'transparent',
    '#ffffff00',
    'rgba(1, 2, 3, 0.5)',
    'none',
    'inherit',
    '',
    'garbage',
    'var(--x)',
  ];
  it.each(['light', 'dark'] as const)(
    'every %s palette key × odd values',
    (mode) => {
      const keys = Object.keys(row()[`${mode}Colors`]).filter((k) => k !== 'chartColors');
      for (const key of keys) {
        for (const value of odd) {
          const theme = row();
          (theme[`${mode}Colors`] as unknown as Record<string, unknown>)[key] = value;
          expect(() => fromLegacyTheme(theme, 'Acme')).not.toThrow();
        }
      }
    },
    30_000,
  );
});

describe('applyLegacyEditToDocument', () => {
  const doc = {
    schemaVersion: 1 as const,
    name: 'Acme',
    preset: 'midnight-ocean',
    overrides: { light: { 'color.surface.popover': '#fefce8' } },
  };
  const shown = (document: typeof doc) => legacyOf(document);

  it('an edit that changes nothing keeps the document as it is', () => {
    const before = shown(doc);
    const result = applyLegacyEditToDocument(doc, before, before);
    expect(result.lossless).toBe(true);
    expect(result.document).toEqual(doc);
  });

  it('a changed color becomes one override; choices the legacy fields cannot express survive', () => {
    const before = shown(doc);
    const after = { ...before, lightColors: { ...before.lightColors, primary: '#4f46e5' } };
    const { document, lossless } = applyLegacyEditToDocument(doc, before, after);
    expect(lossless).toBe(true);
    expect(document.preset).toBe('midnight-ocean');
    expect(document.overrides?.light?.['color.surface.popover']).toBe('#fefce8');
    expect(toCssVariables(resolveTheme(document), 'light')['--primary']).toBe('#4f46e5');
    expect(validateThemeDocument(document).ok).toBe(true);
  });

  it('a font and motion level edit set typography and motion', () => {
    const before = shown(doc);
    const { document } = applyLegacyEditToDocument(doc, before, {
      ...before,
      fontFamily: 'Roboto',
      motionLevel: 'none',
    });
    expect(document.typography?.fontFamily).toBe('Roboto');
    expect(document.motion?.level).toBe('none');
  });

  it('a variable the edit no longer sends (fewer chart colors) keeps its document value', () => {
    // What the API shows: all ten chart colors of the resolved theme.
    const vars = toCssVariables(resolveTheme(doc), 'light');
    const tenCharts = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
      (n) => vars[`--chart-${String(n)}`] ?? '',
    );
    const before = {
      ...shown(doc),
      lightColors: { ...shown(doc).lightColors, chartColors: tenCharts },
    };
    const after = {
      ...before,
      lightColors: { ...before.lightColors, chartColors: tenCharts.slice(0, 5) },
    };
    const result = applyLegacyEditToDocument(doc, before, after);
    expect(result.lossless).toBe(true);
    expect(result.document).toEqual(doc);
  });

  it('a value the document cannot hold is a lossy note', () => {
    const before = shown(doc);
    const after = { ...before, darkColors: { ...before.darkColors, border: 'var(--x)' } };
    const { lossless, notes } = applyLegacyEditToDocument(doc, before, after);
    expect(lossless).toBe(false);
    expect(notes).toContainEqual(expect.objectContaining({ path: '/dark/--border', lossy: true }));
  });
});

/** What a pre-1.5 client is shown for `document`: the legacy fields from its resolved variables. */
function legacyOf(document: Parameters<typeof resolveTheme>[0]): LegacyTheme {
  const theme = resolveTheme(document);
  const vars = (mode: 'light' | 'dark') => toCssVariables(theme, mode);
  const root = vars('light');
  return rowOf({
    root: Object.fromEntries(
      Object.entries(root).filter(([k]) => k === '--radius' || k.startsWith('--motion-')),
    ),
    light: vars('light'),
    dark: vars('dark'),
  });
}

describe('identity E conversion', () => {
  const hueDistance = (a: number, b: number): number => {
    const d = Math.abs(a - b) % 360;
    return d > 180 ? 360 - d : d;
  };
  const BRAND_DERIVED = [
    'color.focus.ring',
    'sidebar.ring',
    'color.surface.accent',
    'color.text.on-accent',
    'sidebar.accent',
    'sidebar.on-accent',
    'sidebar.primary',
    'color.action.primary',
  ];

  it('a row with its own primary gets brand-derived accents, not the default blue', () => {
    const theme = row();
    theme.lightColors.primary = '#e11d48';
    const { document } = fromLegacyTheme(theme, 'Acme');
    expect(document.brand?.primary).toBe('#e11d48');
    for (const section of ['light', 'dark'] as const) {
      const overridden = Object.keys(document.overrides?.[section] ?? {});
      expect(
        overridden.filter((path) => BRAND_DERIVED.includes(path)),
        section,
      ).toEqual([]);
    }
    const resolved = resolveTheme(document);
    for (const mode of ['light', 'dark'] as const) {
      for (const path of BRAND_DERIVED) {
        const [, chroma, hue] = toOklch(resolved[mode][path]?.value as ColorValue).components;
        if (chroma < 0.02) continue;
        expect(hueDistance(hue, 270), `${mode} ${path}`).toBeGreaterThan(30);
      }
    }
  });

  it('a kept text colour that fails AA on the E surfaces is reported and the conversion is not lossless', () => {
    const theme = row();
    theme.lightColors.mutedForeground = '#737373';
    const { document, notes, lossless } = fromLegacyTheme(theme, 'Acme');
    expect(document.overrides?.light?.['color.text.muted']).toBe('#737373');
    expect(lossless).toBe(false);
    expect(notes).toContainEqual(
      expect.objectContaining({
        lossy: true,
        path: '/contrast/light/color.text.muted/color.surface.canvas',
      }),
    );
  });

  it('a font other than the old default is kept', () => {
    const { document } = fromLegacyTheme({ ...row(), fontFamily: 'Roboto' }, 'Acme');
    expect(document.typography).toEqual({ fontFamily: 'Roboto' });
  });
});
