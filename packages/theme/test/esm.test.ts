import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { PRESET_IDS, presetTokens } from '../dist/esm/index.js';

const tokensData = async (id: string): Promise<unknown> =>
  JSON.parse(
    await readFile(fileURLToPath(import.meta.resolve(`@konfiqo/tokens/data/${id}.json`)), 'utf8'),
  );

describe('ESM build', () => {
  it('lists default and the nine ported presets', () => {
    expect(PRESET_IDS).toHaveLength(10);
    expect(PRESET_IDS[0]).toBe('default');
  });

  it('reproduces every preset exactly from the embedded data', async () => {
    for (const id of PRESET_IDS) {
      expect(presetTokens(id), id).toEqual(await tokensData(id));
    }
  });

  it('rejects unknown presets', () => {
    expect(() => presetTokens('nope')).toThrow('unknown preset "nope"');
  });
});
