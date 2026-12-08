import { describe, expect, it } from 'vitest';
import { OVERRIDE_PATHS } from './allowlist.js';
import { validateThemeDocument } from './validate.js';

const minimal = { schemaVersion: 1, name: 'Acme', preset: 'default' };

const issues = (input: unknown) => {
  const result = validateThemeDocument(input);
  return result.ok ? [] : result.issues;
};

describe('validateThemeDocument', () => {
  it('accepts a full document and normalizes values to canonical CSS', () => {
    const result = validateThemeDocument({
      ...minimal,
      preset: 'forest',
      brand: { primary: 'oklch(0.55 0.2 260)', neutral: 'slate', accent: '#F59E0B' },
      typography: { fontFamily: 'Manrope', fontFamilyMono: 'JetBrains Mono' },
      shape: { radius: 'md' },
      density: 'compact',
      motion: { level: 'subtle' },
      overrides: {
        shared: { 'radius.base': '0.75rem', 'motion.duration.fast': '0.1s' },
        light: { 'sidebar.background': 'hsl(0, 0%, 98%)' },
        dark: { 'shadow.card': '0 1px 2px rgba(0,0,0,0.5)' },
      },
    });
    expect(result).toEqual({
      ok: true,
      document: {
        schemaVersion: 1,
        name: 'Acme',
        preset: 'forest',
        brand: { primary: 'oklch(0.55 0.2 260)', neutral: 'slate', accent: '#f59e0b' },
        typography: { fontFamily: 'Manrope', fontFamilyMono: 'JetBrains Mono' },
        shape: { radius: 'md' },
        density: 'compact',
        motion: { level: 'subtle' },
        overrides: {
          shared: { 'radius.base': '0.75rem', 'motion.duration.fast': '100ms' },
          light: { 'sidebar.background': 'rgb(250, 250, 250)' },
          dark: { 'shadow.card': '0 1px 2px rgba(0, 0, 0, 0.5)' },
        },
      },
    });
  });

  it('accepts the minimal document', () => {
    expect(validateThemeDocument(minimal)).toEqual({ ok: true, document: minimal });
  });

  it.each([
    ['not an object', 'x', [{ path: '', message: 'expected a theme document object' }]],
    [
      'wrong schemaVersion',
      { ...minimal, schemaVersion: 2 },
      [{ path: '/schemaVersion', message: 'expected 1' }],
    ],
    [
      'unknown preset',
      { ...minimal, preset: 'konfiqo-classic' },
      [{ path: '/preset', message: 'unknown preset "konfiqo-classic"' }],
    ],
    [
      'unknown key',
      { ...minimal, css: ':root{}' },
      [{ path: '/css', message: 'unknown property' }],
    ],
    [
      'unknown nested key',
      { ...minimal, brand: { logo: 'x' } },
      [{ path: '/brand/logo', message: 'unknown property' }],
    ],
    [
      'bad brand color',
      { ...minimal, brand: { primary: 'red' } },
      [
        {
          path: '/brand/primary',
          message: 'expected a color: #rrggbb, rgb(), hsl(), oklch() or transparent',
        },
      ],
    ],
    [
      'translucent brand color',
      { ...minimal, brand: { primary: 'oklch(0.5 0.2 260 / 50%)' } },
      [{ path: '/brand/primary', message: 'expected an opaque color' }],
    ],
    [
      'unknown neutral',
      { ...minimal, brand: { neutral: 'beige' } },
      [{ path: '/brand/neutral', message: 'expected one of neutral, slate, gray, zinc, stone' }],
    ],
    [
      'font outside the allowlist',
      { ...minimal, typography: { fontFamily: 'Comic Sans MS' } },
      [{ path: '/typography/fontFamily', message: 'unsupported font "Comic Sans MS"' }],
    ],
    [
      'name too long',
      { ...minimal, name: 'x'.repeat(81) },
      [{ path: '/name', message: 'expected a name of 1 to 80 characters' }],
    ],
    [
      'missing name',
      { schemaVersion: 1, preset: 'default' },
      [{ path: '/name', message: 'expected a name of 1 to 80 characters' }],
    ],
    [
      'non-allowlisted override',
      { ...minimal, overrides: { light: { 'color.neutral.0': '#ffffff' } } },
      [
        {
          path: '/overrides/light/color.neutral.0',
          message: '"color.neutral.0" cannot be overridden',
        },
      ],
    ],
    [
      'unknown override path',
      { ...minimal, overrides: { light: { 'color.nope': '#ffffff' } } },
      [{ path: '/overrides/light/color.nope', message: '"color.nope" cannot be overridden' }],
    ],
    [
      'mode path under shared',
      { ...minimal, overrides: { shared: { 'color.text.default': '#000000' } } },
      [
        {
          path: '/overrides/shared/color.text.default',
          message:
            '"color.text.default" depends on the mode: set it under /overrides/light and /overrides/dark',
        },
      ],
    ],
    [
      'shared path under a mode',
      { ...minimal, overrides: { dark: { 'radius.base': '1rem' } } },
      [
        {
          path: '/overrides/dark/radius.base',
          message: '"radius.base" is mode-independent: set it under /overrides/shared',
        },
      ],
    ],
    [
      'wrong value type',
      { ...minimal, overrides: { shared: { 'radius.base': '#ffffff' } } },
      [{ path: '/overrides/shared/radius.base', message: 'expected a length in px or rem' }],
    ],
    [
      'unknown override section',
      { ...minimal, overrides: { print: {} } },
      [{ path: '/overrides/print', message: 'unknown property' }],
    ],
  ])('%s', (_name, input, expected) => {
    expect(issues(input)).toEqual(expected);
  });

  it('returns every issue at once', () => {
    expect(
      issues({
        schemaVersion: 3,
        name: '',
        preset: 'default',
        overrides: { light: { 'color.neutral.0': 'x' } },
      }).map((i) => i.path),
    ).toEqual(['/schemaVersion', '/name', '/overrides/light/color.neutral.0']);
  });

  it('escapes "/" and "~" in JSON pointers', () => {
    expect(issues({ ...minimal, 'a/b~c': 1 })).toEqual([
      { path: '/a~1b~0c', message: 'unknown property' },
    ]);
  });
});

describe('OVERRIDE_PATHS', () => {
  it('covers every legacy-mapped token, chart 1–10 included, and no primitive', () => {
    expect(OVERRIDE_PATHS.light).toContain('color.chart.10');
    expect(OVERRIDE_PATHS.light).toContain('sidebar.on-accent');
    expect(OVERRIDE_PATHS.shared).toEqual([
      'motion.duration.base',
      'motion.duration.fast',
      'motion.duration.slow',
      'motion.easing.standard',
      'motion.hover-lift',
      'radius.base',
    ]);
    expect(OVERRIDE_PATHS.light).toEqual(OVERRIDE_PATHS.dark);
    expect(
      [...OVERRIDE_PATHS.light, ...OVERRIDE_PATHS.shared].some((p) =>
        p.startsWith('color.neutral'),
      ),
    ).toBe(false);
  });
});
