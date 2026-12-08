import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { buildArtifacts } from './build.js';
import { loadConfig } from './config.js';

const configPath = join(import.meta.dirname, '../test-fixtures/build/tokens.config.json');
const outDir = (): Promise<string> => mkdtemp(join(tmpdir(), 'konfiqo-tokens-'));

describe('buildArtifacts', () => {
  it('writes the expected file set', async () => {
    const files = await buildArtifacts(await loadConfig(configPath), {
      outDir: await outDir(),
      platforms: ['web', 'json'],
    });
    expect(files).toEqual([
      'css/compat.css',
      'css/tokens.css',
      'index.d.ts',
      'index.js',
      'json/default.json',
      'json/ink.json',
    ]);
  });

  it('tokens.css declares light vars under :root and dark vars under .dark', async () => {
    const dir = await outDir();
    await buildArtifacts(await loadConfig(configPath), { outDir: dir, platforms: ['web'] });
    const css = await readFile(join(dir, 'css/tokens.css'), 'utf8');
    const [root = '', dark = ''] = css.split('.dark {');
    expect(root).toContain(':root {');
    expect(root).toContain('  --ds-color-text-default: oklch(0.145 0 0);');
    expect(root).toContain('  --ds-radius-base: 0.625rem;');
    expect(dark).toContain('  --ds-color-text-default: oklch(1 0 0);');
    expect(dark).not.toContain('--ds-radius-base');
  });

  it('compat.css aliases each legacy variable', async () => {
    const dir = await outDir();
    await buildArtifacts(await loadConfig(configPath), { outDir: dir, platforms: ['web'] });
    const css = await readFile(join(dir, 'css/compat.css'), 'utf8');
    expect(css).toContain(':root, [data-ds-theme] {');
    expect(css).toContain('  --foreground: var(--ds-color-text-default);');
    expect(css).toContain('  --radius: var(--ds-radius-base);');
  });

  it('exports token maps and the compat map from index.js', async () => {
    const dir = await outDir();
    await buildArtifacts(await loadConfig(configPath), { outDir: dir, platforms: ['web'] });
    const mod = (await import(pathToFileURL(join(dir, 'index.js')).href)) as {
      tokens: {
        shared: Record<string, string>;
        light: Record<string, string>;
        dark: Record<string, string>;
      };
      compat: Record<string, string>;
      presets: { id: string; name: string }[];
    };
    expect(mod.tokens.light['--ds-color-text-default']).toBe('oklch(0.145 0 0)');
    expect(mod.tokens.shared['--ds-radius-base']).toBe('0.625rem');
    expect(mod.compat['--foreground']).toBe('--ds-color-text-default');
    expect(mod.presets).toEqual([
      { id: 'default', name: 'Default' },
      { id: 'ink', name: 'Ink' },
    ]);
  });

  it('two builds into different dirs are byte-identical', async () => {
    const config = await loadConfig(configPath);
    const [a, b] = [await outDir(), await outDir()];
    const files = await buildArtifacts(config, { outDir: a, platforms: ['web', 'json'] });
    await buildArtifacts(config, { outDir: b, platforms: ['web', 'json'] });
    for (const file of files) {
      expect(await readFile(join(b, file), 'utf8')).toBe(await readFile(join(a, file), 'utf8'));
    }
  });

  it('--preset limits json output', async () => {
    const files = await buildArtifacts(await loadConfig(configPath), {
      outDir: await outDir(),
      platforms: ['json'],
      presets: ['ink'],
    });
    expect(files).toEqual(['json/ink.json']);
  });

  it('json output holds the resolved preset values', async () => {
    const dir = await outDir();
    await buildArtifacts(await loadConfig(configPath), {
      outDir: dir,
      platforms: ['json'],
      presets: ['ink'],
    });
    const json = JSON.parse(await readFile(join(dir, 'json/ink.json'), 'utf8')) as {
      light: Record<string, string>;
    };
    expect(json.light['--ds-color-text-default']).toBe('oklch(0.3 0.05 260)');
  });

  it('writes resolved structured data per preset', async () => {
    const dir = await outDir();
    const files = await buildArtifacts(await loadConfig(configPath), {
      outDir: dir,
      platforms: ['data'],
    });
    expect(files).toEqual(['data/default.json', 'data/ink.json']);
    const data = JSON.parse(await readFile(join(dir, 'data/default.json'), 'utf8')) as {
      shared: Record<string, unknown>;
      light: Record<string, unknown>;
      dark: Record<string, unknown>;
    };
    expect(data.light['color.text.default']).toEqual({
      type: 'color',
      value: { colorSpace: 'oklch', components: [0.145, 0, 0] },
    });
    expect(data.shared['radius.base']).toEqual({
      type: 'dimension',
      value: { value: 0.625, unit: 'rem' },
    });
    expect(Object.keys(data.shared)).toEqual([...Object.keys(data.shared)].sort());
    expect(data.light['color.neutral.0']).toBeUndefined();
  });
});
