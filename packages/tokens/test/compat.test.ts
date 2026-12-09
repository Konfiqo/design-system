import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compat, tokens } from '../dist/index.js';
import { corrections, expectedValue } from './expected.js';

interface Legacy {
  root: Record<string, string>;
  light: Record<string, string>;
  dark: Record<string, string>;
}

const legacy = JSON.parse(
  await readFile(join(import.meta.dirname, 'fixtures/legacy-default.json'), 'utf8'),
) as Legacy;

const resolve = (mode: 'light' | 'dark', legacyName: string): string | undefined => {
  const target = compat[legacyName];
  if (target === undefined) return undefined;
  return tokens[mode][target] ?? tokens.shared[target];
};

describe('legacy compatibility (default preset)', () => {
  it('covers exactly the legacy variables', () => {
    const expected = [
      ...new Set([
        ...Object.keys(legacy.root),
        ...Object.keys(legacy.light),
        ...Object.keys(legacy.dark),
      ]),
    ].sort();
    expect(expected).toHaveLength(57);
    // Legacy themes may store up to 10 chart colors; 6–10 had no default before.
    const extended = ['--chart-6', '--chart-7', '--chart-8', '--chart-9', '--chart-10'];
    expect(Object.keys(compat).sort()).toEqual([...expected, ...extended].sort());
  });

  it('reproduces the legacy default in light, except the listed changes', () => {
    for (const [name, value] of Object.entries(legacy.light)) {
      expect
        .soft(resolve('light', name), name)
        .toBe(expectedValue('default', 'light', name, value));
    }
  });

  it('reproduces the legacy default in dark, except the listed changes', () => {
    for (const [name, value] of Object.entries(legacy.dark)) {
      expect.soft(resolve('dark', name), name).toBe(expectedValue('default', 'dark', name, value));
    }
  });

  it('every correction really changes a value', () => {
    for (const c of corrections)
      expect(c.corrected, `${c.preset} ${c.mode} ${c.variable}`).not.toBe(c.legacy);
  });

  it('reproduces the mode-independent legacy variables, except listed changes', () => {
    for (const [name, value] of Object.entries(legacy.root)) {
      const target = compat[name];
      for (const mode of ['light', 'dark'] as const) {
        expect
          .soft(target === undefined ? undefined : tokens.shared[target], `${mode} ${name}`)
          .toBe(expectedValue('default', mode, name, value));
      }
    }
  });
});
