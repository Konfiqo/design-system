import { describe, expect, it } from 'vitest';
import { legacyFixture, rowOf, type LegacyVariables } from '../../test/legacy-rows.js';
import {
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

  it("fontFamily 'Inter' → typography; 'ui-monospace' mono → non-lossy note", () => {
    const { document, notes, lossless } = fromLegacyTheme(row(), 'Acme');
    expect(document.typography).toEqual({ fontFamily: 'Inter' });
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
