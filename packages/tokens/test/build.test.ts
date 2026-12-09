import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { presets, tokens } from '../dist/index.js';

const dist = join(import.meta.dirname, '../dist');

describe('@konfiqo/tokens artifacts', () => {
  it('tokens.css and compat.css exist and contain no vendor name', async () => {
    for (const file of ['css/tokens.css', 'css/compat.css']) {
      const css = await readFile(join(dist, file), 'utf8');
      expect(css.length).toBeGreaterThan(0);
      expect(css).not.toMatch(/konfiqo/i);
    }
  });

  it('json/default.json equals the exported tokens', async () => {
    const json = JSON.parse(await readFile(join(dist, 'json/default.json'), 'utf8')) as unknown;
    expect(json).toEqual(tokens);
  });

  it('defines the overlay scrim and shell sizes', () => {
    const t = tokens as unknown as Record<'shared' | 'light' | 'dark', Record<string, string>>;
    expect(t.light['--ds-color-overlay-scrim']).toBe('rgba(15, 23, 38, 0.18)');
    expect(t.dark['--ds-color-overlay-scrim']).toBe('rgba(5, 8, 14, 0.55)');
    expect(t.shared['--ds-size-shell-sidebar']).toBe('16rem');
    expect(t.shared['--ds-size-shell-sidebar-collapsed']).toBe('5.25rem');
    expect(t.shared['--ds-size-shell-topbar']).toBe('3.5rem');
  });

  it('defines the identity E base: canvas, glass, ambient, radius scale, Manrope', () => {
    const t = tokens as unknown as Record<'shared' | 'light' | 'dark', Record<string, string>>;
    expect(t.shared['--ds-font-family-sans']).toMatch(/^Manrope,/);
    expect(t.shared['--ds-radius-base']).toBe('0.875rem');
    expect(t.shared['--ds-radius-card']).toBe('1.5rem');
    expect(t.shared['--ds-radius-layer']).toBe('1.75rem');
    expect(t.light['--ds-color-surface-canvas']).toBe('#e8ecf2');
    expect(t.dark['--ds-color-surface-canvas']).toBe('#0b0f18');
    expect(t.light['--ds-color-surface-glass']).toBe('rgba(255, 255, 255, 0.62)');
    expect(t.dark['--ds-color-surface-glass']).toBe('rgba(22, 28, 42, 0.6)');
    expect(t.light['--ds-color-ambient-1']).toBe('#c9d3ff');
    expect(t.dark['--ds-color-ambient-2']).toBe('#0f5a4f');
  });

  it('ships the default preset first', () => {
    expect(presets[0]).toEqual({ id: 'default', name: 'Default' });
  });

  it('writes json and data for every preset', async () => {
    for (const { id } of presets) {
      for (const dir of ['json', 'data']) {
        const content = await readFile(join(dist, `${dir}/${id}.json`), 'utf8');
        expect(content).not.toMatch(/konfiqo/i);
      }
    }
  });

  it('defines every semantic color in both modes', () => {
    expect(Object.keys(tokens.light).sort()).toEqual(Object.keys(tokens.dark).sort());
  });
});
