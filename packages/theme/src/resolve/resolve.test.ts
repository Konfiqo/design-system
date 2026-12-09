import { describe, expect, it } from 'vitest';
import { contrastRatio } from '../color/contrast.js';
import { inGamut } from '../color/convert.js';
import { neutralAt } from '../color/ramp.js';
import { presetTokens } from '../data.js';
import type { ThemeDocument } from '../document/schema.js';
import { MODES } from '../types.js';
import { formatValue } from '../value/format.js';
import { parseColor, type ColorValue } from '../value/parse.js';
import { resolveTheme, ThemeError } from './resolve.js';

const doc = (extra: Partial<ThemeDocument> = {}): ThemeDocument => ({
  schemaVersion: 1,
  name: 'Test',
  preset: 'default',
  ...extra,
});
const css = (
  theme: ReturnType<typeof resolveTheme>,
  section: 'shared' | 'light' | 'dark',
  path: string,
) => {
  const token = theme[section][path];
  return token ? formatValue(token.type, token.value) : undefined;
};
const color = (
  theme: ReturnType<typeof resolveTheme>,
  mode: 'light' | 'dark',
  path: string,
): ColorValue => theme[mode][path]?.value as ColorValue;

describe('resolveTheme', () => {
  it('a document with only a preset equals the preset', () => {
    for (const id of ['default', 'forest', 'mono']) {
      const theme = resolveTheme(doc({ preset: id }));
      expect({ shared: theme.shared, light: theme.light, dark: theme.dark }).toEqual(
        presetTokens(id),
      );
      expect(theme.motionLevel).toBe('standard');
    }
  });

  it('rejects an invalid document with its issues', () => {
    expect(() => resolveTheme({ schemaVersion: 1, name: 'x', preset: 'nope' })).toThrow(ThemeError);
    try {
      resolveTheme({ schemaVersion: 1, name: 'x', preset: 'nope' });
    } catch (error) {
      expect((error as ThemeError).issues).toEqual([
        { path: '/preset', message: 'unknown preset "nope"' },
      ]);
    }
  });

  it('brand.neutral recolors the neutral roles from the chosen ramp', () => {
    const theme = resolveTheme(doc({ brand: { neutral: 'slate' } }));
    // Identity E roles: tinted canvas, white cards, translucent glass, on the slate tint.
    expect(color(theme, 'light', 'color.surface.canvas')).toEqual(neutralAt('slate', 0.942));
    expect(color(theme, 'light', 'color.surface.card')).toEqual(neutralAt('slate', 1));
    expect(color(theme, 'light', 'color.surface.muted')).toEqual(neutralAt('slate', 0.957));
    expect(color(theme, 'light', 'color.text.default')).toEqual(neutralAt('slate', 0.205));
    expect(color(theme, 'light', 'color.surface.glass')).toEqual({
      ...neutralAt('slate', 1),
      alpha: 0.62,
    });
    expect(color(theme, 'dark', 'color.surface.canvas')).toEqual(neutralAt('slate', 0.169));
    expect(color(theme, 'dark', 'color.text.muted')).toEqual(neutralAt('slate', 0.723));
    expect(theme.light['color.action.destructive']).toEqual(
      presetTokens('default').light['color.action.destructive'],
    );
  });

  it('brand.primary drives action, focus, sidebar and accent colors', () => {
    const theme = resolveTheme(doc({ brand: { primary: 'oklch(0.55 0.2 260)' } }));
    expect(css(theme, 'light', 'color.action.primary')).toBe('oklch(0.55 0.2 260)');
    expect(css(theme, 'light', 'sidebar.primary')).toBe('oklch(0.55 0.2 260)');
    expect(color(theme, 'light', 'color.action.on-primary')).toEqual(
      presetTokens('default').shared['color.neutral.0']?.value,
    );
    expect(color(theme, 'light', 'color.focus.ring').components[2]).toBe(260);
    expect(color(theme, 'light', 'color.surface.accent').components[0]).toBe(0.97);
    expect(color(theme, 'dark', 'color.action.primary').components[0]).toBe(0.707);
    for (const mode of MODES) {
      const ratio = contrastRatio(
        color(theme, mode, 'color.action.on-primary'),
        color(theme, mode, 'color.action.primary'),
      );
      expect(ratio, mode).toBeGreaterThan(4.5);
    }
  });

  it('picks dark text on a light brand primary', () => {
    const theme = resolveTheme(doc({ brand: { primary: '#fde047' } }));
    expect(color(theme, 'light', 'color.action.on-primary')).toEqual(
      presetTokens('default').shared['color.neutral.950']?.value,
    );
  });

  it('brand.accent replaces the accent pairs', () => {
    const theme = resolveTheme(
      doc({ brand: { primary: 'oklch(0.55 0.2 260)', accent: 'oklch(0.7 0.15 60)' } }),
    );
    expect(color(theme, 'light', 'color.surface.accent').components[2]).toBe(60);
    expect(color(theme, 'dark', 'sidebar.accent').components[2]).toBe(60);
    expect(color(theme, 'light', 'color.focus.ring').components[2]).toBe(260);
  });

  it('a gamut-edge brand primary yields only finite, in-gamut colors', () => {
    const theme = resolveTheme(doc({ brand: { primary: 'oklch(0.7 0.37 145)' } }));
    for (const mode of MODES) {
      for (const [path, token] of Object.entries(theme[mode])) {
        if (token.type !== 'color') continue;
        const value = token.value as ColorValue;
        expect(value.components.every(Number.isFinite), path).toBe(true);
        // Colors generated from the brand ramp; the light primary is the input itself.
        const generated = [
          'color.focus.ring',
          'sidebar.ring',
          'color.surface.accent',
          'color.text.on-accent',
        ];
        if (generated.includes(path) || (mode === 'dark' && path === 'color.action.primary'))
          expect(inGamut(value), `${mode} ${path}`).toBe(true);
      }
    }
  });

  it('typography sets the font families with fallbacks', () => {
    const theme = resolveTheme(
      doc({ typography: { fontFamily: 'Manrope', fontFamilyMono: 'Fira Code' } }),
    );
    expect(css(theme, 'shared', 'font.family.sans')).toBe(
      'Manrope, ui-sans-serif, system-ui, sans-serif',
    );
    expect(css(theme, 'shared', 'font.family.mono')).toBe(
      '"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
    );
  });

  it('shape.radius picks the base radius', () => {
    expect(css(resolveTheme(doc({ shape: { radius: 'none' } })), 'shared', 'radius.base')).toBe(
      '0',
    );
    expect(css(resolveTheme(doc({ shape: { radius: 'md' } })), 'shared', 'radius.base')).toBe(
      '0.5rem',
    );
    expect(css(resolveTheme(doc({ shape: { radius: 'full' } })), 'shared', 'radius.base')).toBe(
      '1rem',
    );
  });

  it('compact density shrinks control heights', () => {
    const theme = resolveTheme(doc({ density: 'compact' }));
    expect(css(theme, 'shared', 'size.control.md')).toBe('2.1875rem');
    expect(css(theme, 'shared', 'space.4')).toBe('1rem');
  });

  it('motion levels', () => {
    const none = resolveTheme(doc({ motion: { level: 'none' } }));
    expect(css(none, 'shared', 'motion.duration.base')).toBe('0ms');
    expect(css(none, 'shared', 'motion.hover-lift')).toBe('0');
    expect(none.motionLevel).toBe('none');
    const subtle = resolveTheme(doc({ motion: { level: 'subtle' } }));
    expect(css(subtle, 'shared', 'motion.duration.base')).toBe('200ms');
    expect(css(subtle, 'shared', 'motion.hover-lift')).toBe('0');
  });

  it('overrides are applied last and beat brand inputs', () => {
    const theme = resolveTheme(
      doc({
        brand: { primary: 'oklch(0.55 0.2 260)' },
        motion: { level: 'none' },
        overrides: {
          light: { 'color.action.primary': '#123456' },
          shared: { 'motion.duration.fast': '50ms' },
        },
      }),
    );
    expect(css(theme, 'light', 'color.action.primary')).toBe('#123456');
    expect(css(theme, 'shared', 'motion.duration.fast')).toBe('50ms');
    expect(css(theme, 'dark', 'color.action.primary')).not.toBe('#123456');
  });

  it('keeps the validated document', () => {
    const theme = resolveTheme({ ...doc(), brand: { primary: '#ABCDEF' } });
    expect(theme.document.brand?.primary).toBe('#abcdef');
    expect(parseColor(theme.document.brand?.primary)).toBeDefined();
  });
});
