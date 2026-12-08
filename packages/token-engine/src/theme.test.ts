import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TokenError } from './errors.js';
import type { PresetConfig, TokenConfig } from './model.js';
import { resolveTheme, validateAll } from './theme.js';

const f = (name: string): string => join(import.meta.dirname, '../test-fixtures/theme', name);
const preset = (
  id: string,
  layers: Partial<Omit<PresetConfig, 'id' | 'name'>> = {},
): PresetConfig => ({
  id,
  name: id,
  shared: [],
  light: [],
  dark: [],
  ...layers,
});
const config = (overrides: Partial<TokenConfig> = {}): TokenConfig => ({
  prefix: 'ds',
  selectors: { light: ':root', dark: '.dark', compat: ':root' },
  base: {
    shared: [f('shared.tokens.json')],
    light: [f('light.tokens.json')],
    dark: [f('dark.tokens.json')],
  },
  presets: [preset('default')],
  defaultPreset: 'default',
  compat: { '--foreground': 'color.text.default', '--radius': 'radius.base' },
  compatFile: f('compat.json'),
  configDir: f(''),
  ...overrides,
});
const issuesOf = async (promise: Promise<unknown>) => {
  const error = await promise.then(
    () => undefined,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(TokenError);
  return (error as TokenError).issues;
};

describe('resolveTheme', () => {
  it("aliases in a mode resolve to that mode's values", async () => {
    const theme = await resolveTheme(config(), 'default');
    expect(theme.light.get('color.text.default')?.value).toEqual({
      colorSpace: 'oklch',
      components: [0.145, 0, 0],
    });
    expect(theme.dark.get('color.text.default')?.value).toEqual({
      colorSpace: 'oklch',
      components: [1, 0, 0],
    });
    expect(theme.shared.has('radius.base')).toBe(true);
    expect(theme.light.has('radius.base')).toBe(false);
  });

  it('preset values override base values', async () => {
    const theme = await resolveTheme(
      config({
        presets: [preset('default'), preset('ink', { light: [f('preset-ink.tokens.json')] })],
      }),
      'ink',
    );
    expect(theme.light.get('color.text.default')?.value).toEqual({
      colorSpace: 'oklch',
      components: [0.3, 0.05, 260],
    });
    expect(theme.dark.get('color.text.default')?.value).toEqual({
      colorSpace: 'oklch',
      components: [1, 0, 0],
    });
  });

  it('rejects overriding an unknown path', async () => {
    const issues = await issuesOf(
      resolveTheme(
        config({ presets: [preset('default', { light: [f('preset-unknown.tokens.json')] })] }),
        'default',
      ),
    );
    expect(issues).toEqual([
      {
        file: f('preset-unknown.tokens.json'),
        path: 'color.text.nope',
        message: 'preset "default" overrides unknown token',
      },
    ]);
  });

  it('rejects a $type change', async () => {
    const issues = await issuesOf(
      resolveTheme(
        config({ presets: [preset('default', { light: [f('preset-type.tokens.json')] })] }),
        'default',
      ),
    );
    expect(issues).toEqual([
      {
        file: f('preset-type.tokens.json'),
        path: 'color.text.default',
        message: 'preset "default" changes $type from color to dimension',
      },
    ]);
  });

  it('reports paths missing from dark', async () => {
    const base = {
      shared: [f('shared.tokens.json')],
      light: [f('light.tokens.json')],
      dark: [f('dark-missing.tokens.json')],
    };
    const issues = await issuesOf(resolveTheme(config({ base }), 'default'));
    expect(issues).toEqual([
      { file: f('light.tokens.json'), path: 'color.surface.canvas', message: 'missing in dark' },
    ]);
  });

  it('rejects duplicate base definitions', async () => {
    const base = {
      shared: [f('shared.tokens.json'), f('dup.tokens.json')],
      light: [f('light.tokens.json')],
      dark: [f('dark.tokens.json')],
    };
    const issues = await issuesOf(resolveTheme(config({ base }), 'default'));
    expect(issues).toEqual([
      {
        file: f('dup.tokens.json'),
        path: 'color.neutral.0',
        message: `defined in both ${f('shared.tokens.json')} and ${f('dup.tokens.json')}`,
      },
    ]);
  });
});

describe('validateAll', () => {
  it('passes a consistent configuration', async () => {
    expect(await validateAll(config())).toEqual([]);
  });

  it('rejects compat targets that do not exist', async () => {
    const issues = await validateAll(config({ compat: { '--x': 'color.missing' } }));
    expect(issues).toEqual([
      {
        file: f('compat.json'),
        path: '--x',
        message: 'compat "--x" targets unknown token "color.missing"',
      },
    ]);
  });

  it('rejects two shared tokens that map to the same CSS variable', async () => {
    const base = {
      shared: [f('shared.tokens.json'), f('collide.tokens.json')],
      light: [f('light.tokens.json')],
      dark: [f('dark.tokens.json')],
    };
    const issues = await validateAll(config({ base }));
    expect(issues).toEqual([
      {
        file: f('collide.tokens.json'),
        path: 'brandPrimary',
        message: 'CSS variable --ds-brand-primary is also produced by "brand.primary"',
      },
    ]);
  });

  it('rejects a mode token whose CSS variable collides with a shared token', async () => {
    const base = {
      shared: [f('shared.tokens.json')],
      light: [f('light-collide.tokens.json')],
      dark: [f('dark-collide.tokens.json')],
    };
    const issues = await validateAll(config({ base }));
    const message = 'CSS variable --ds-radius-base is also produced by "radius.base"';
    expect(issues).toEqual([
      { file: f('light-collide.tokens.json'), path: 'radius-base', message },
      { file: f('dark-collide.tokens.json'), path: 'radius-base', message },
    ]);
  });
});
