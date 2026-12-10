import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { PRESET_IDS, resolveTheme, toCss, toCssVariables, toNativeTheme } from '../src/index.js';

const built = async (file: string): Promise<string> =>
  (await readFile(fileURLToPath(import.meta.resolve(`@konfiqo/tokens/${file}`)), 'utf8')).replace(
    /^\/\*\*[\s\S]*?\*\/\n\n/,
    '',
  );
const theme = (preset = 'default', extra: object = {}) =>
  resolveTheme({ schemaVersion: 1, name: 'Test', preset, ...extra });

describe('toCss', () => {
  it('default equals the built tokens.css and compat.css, declaration for declaration', async () => {
    expect(toCss(theme())).toBe(
      `${await built('css/tokens.css')}\n${await built('css/compat.css')}`,
    );
  });

  it('honours custom selectors and can leave out the compat block', () => {
    const css = toCss(theme(), {
      light: '[data-theme="a"]',
      dark: '[data-theme="a"].dark',
      compat: false,
    });
    expect(css.startsWith('[data-theme="a"] {\n')).toBe(true);
    expect(css).toContain('\n[data-theme="a"].dark {\n');
    expect(css).not.toContain('--primary:');
  });

  it('never contains the vendor name', () => {
    for (const id of PRESET_IDS) expect(toCss(theme(id))).not.toMatch(/konfiqo/i);
  });
});

describe('toCssVariables', () => {
  it('holds --ds-* and legacy variables with resolved values, never var()', () => {
    const vars = toCssVariables(theme('default', { brand: { primary: '#4f46e5' } }), 'dark');
    expect(vars['--primary']).toBe(vars['--ds-color-action-primary']);
    expect(vars['--radius']).toBe('0.875rem');
    expect(Object.values(vars).some((v) => v.includes('var('))).toBe(false);
    expect(vars['--ds-color-neutral-0']).toBe('oklch(1 0 0)');
  });
});

describe('toNativeTheme', () => {
  const native = toNativeTheme(
    theme('default', { brand: { primary: 'oklch(0.55 0.2 260)' } }),
    'light',
  );

  it('nests by token path with React Native value forms', () => {
    expect(native.color.surface.canvas).toBe('#e8ecf2');
    expect(native.color.border.default).toMatch(/^#[0-9a-f]{6}$/);
    expect(native.radius.base).toBe(14);
    expect(native.radius.card).toBe(24);
    expect(native.motion.duration.base).toBe(200);
    expect(native.motion.easing.standard).toEqual([0.2, 0, 0, 1]);
    expect(native.font.family.sans).toBe('Manrope');
    expect(native.shadow.card).toEqual([
      { color: 'rgba(15, 23, 38, 0.04)', offset: { width: 0, height: 1 }, radius: 0, spread: 0 },
      { color: 'rgba(15, 23, 38, 0.06)', offset: { width: 0, height: 16 }, radius: 40, spread: 0 },
    ]);
  });

  it('dark translucent colors become rgba()', () => {
    const dark = toNativeTheme(theme(), 'dark');
    expect(dark.color.border.default).toBe('rgba(255, 255, 255, 0.06)');
    expect(dark.color.surface.glass).toBe('rgba(22, 28, 42, 0.6)');
  });

  it('every number is finite and every color is RN-compatible', () => {
    const walk = (node: unknown, path: string): void => {
      if (typeof node === 'number') expect(Number.isFinite(node), path).toBe(true);
      else if (typeof node === 'string' && path.startsWith('color'))
        expect(node, path).toMatch(/^(#[0-9a-f]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/);
      else if (node && typeof node === 'object')
        for (const [k, v] of Object.entries(node)) walk(v, path ? `${path}.${k}` : k);
    };
    walk(native, '');
  });
});
