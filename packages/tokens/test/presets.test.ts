import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compat, presets } from '../dist/index.js';
import { expectedValue } from './expected.js';

interface LegacyPreset {
  name: string;
  root: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
}
interface PresetJson {
  shared: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
}

const read = async <T>(path: string): Promise<T> =>
  JSON.parse(await readFile(join(import.meta.dirname, path), 'utf8')) as T;

const legacy = (
  await read<{ presets: Record<string, LegacyPreset> }>('fixtures/legacy-presets.json')
).presets;

/** `0rem` and `0px` render exactly like `0`; the token engine writes zero lengths unitless. */
const normalize = (value: string | undefined): string | undefined =>
  value?.replace(/^0(?:rem|px)$/, '0');

describe('ported backoffice presets', () => {
  it('lists default followed by the backoffice presets in gallery order', () => {
    expect(presets.map((p) => p.id)).toEqual(['default', ...Object.keys(legacy)]);
    expect(presets.slice(1).map((p) => p.name)).toEqual(Object.values(legacy).map((p) => p.name));
  });

  for (const [id, preset] of Object.entries(legacy)) {
    it(`${id} reproduces the legacy theme CSS in light, dark and root, except listed changes`, async () => {
      const json = await read<PresetJson>(`../dist/json/${id}.json`);
      const value = (mode: 'light' | 'dark', name: string): string | undefined => {
        const target = compat[name];
        return target === undefined ? undefined : (json[mode][target] ?? json.shared[target]);
      };
      for (const mode of ['light', 'dark'] as const) {
        for (const [name, expected] of Object.entries(preset[mode])) {
          expect
            .soft(value(mode, name), `${mode} ${name}`)
            .toBe(expectedValue(id, mode, name, expected));
        }
        for (const [name, expected] of Object.entries(preset.root)) {
          expect
            .soft(normalize(value(mode, name)), `${mode} ${name}`)
            .toBe(normalize(expectedValue(id, mode, name, expected)));
        }
      }
    });
  }
});
