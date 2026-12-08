import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';
import { TokenError } from './errors.js';

const dir = join(import.meta.dirname, '../test-fixtures/config');

describe('loadConfig', () => {
  it('resolves file lists against the config directory', async () => {
    const config = await loadConfig(join(dir, 'tokens.config.json'));
    expect(config.configDir).toBe(dir);
    expect(config.base.light).toEqual([join(dir, 'src/light.tokens.json')]);
    expect(config.compat).toEqual({ '--radius': 'radius.base' });
    expect(config.compatFile).toBe(join(dir, 'src/compat.json'));
    expect(config.presets.map((p) => p.id)).toEqual(['default']);
  });

  it('rejects a defaultPreset that is not in presets', async () => {
    const file = join(dir, 'bad-default.config.json');
    const error = await loadConfig(file).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TokenError);
    expect((error as TokenError).issues).toEqual([
      { file, path: 'defaultPreset', message: 'unknown preset "missing"' },
    ]);
  });
});
