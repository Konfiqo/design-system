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

  it('ships the default preset', () => {
    expect(presets).toEqual([{ id: 'default', name: 'Default' }]);
  });

  it('defines every semantic color in both modes', () => {
    expect(Object.keys(tokens.light).sort()).toEqual(Object.keys(tokens.dark).sort());
  });
});
