import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { resolveTheme, toCssVariables } from '../src/index.js';

interface Legacy {
  root: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
}
const fixtures = join(import.meta.dirname, '../../tokens/test/fixtures');
const read = async <T>(file: string): Promise<T> =>
  JSON.parse(await readFile(join(fixtures, file), 'utf8')) as T;

const legacy: Record<string, Legacy> = {
  default: await read<Legacy>('legacy-default.json'),
  ...(await read<{ presets: Record<string, Legacy> }>('legacy-presets.json')).presets,
};

/** `0rem` renders exactly like `0` (the engine writes zero lengths unitless). */
const normalize = (value: string | undefined): string | undefined =>
  value?.replace(/^0(?:rem|px)$/, '0');

describe('a document naming only a preset reproduces the legacy theme variables', () => {
  for (const [id, expected] of Object.entries(legacy)) {
    it(id, () => {
      const theme = resolveTheme({ schemaVersion: 1, name: id, preset: id });
      for (const mode of ['light', 'dark'] as const) {
        const vars = toCssVariables(theme, mode);
        for (const [name, value] of Object.entries(expected[mode])) {
          expect.soft(vars[name], `${mode} ${name}`).toBe(value);
        }
        for (const [name, value] of Object.entries(expected.root)) {
          expect.soft(normalize(vars[name]), `${mode} ${name}`).toBe(normalize(value));
        }
      }
    });
  }
});
