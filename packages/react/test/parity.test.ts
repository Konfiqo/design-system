import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTRACTS } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import { srcDir } from './css-lint.js';

/** Exports that are not components of the closed vocabulary. */
const INFRASTRUCTURE = new Set(['DesignSystemProvider']);
export const kebab = (name: string): string =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const componentExports = Object.entries(api)
  .filter(
    ([name, value]) =>
      /^[A-Z]/.test(name) && typeof value === 'function' && !INFRASTRUCTURE.has(name),
  )
  .map(([name]) => name)
  .sort();

interface ManifestEntry {
  name: string;
  tokens: string[];
}
const manifestPath = join(import.meta.dirname, '../dist/manifest.json');

describe('contracts, exports, stories and manifest agree', () => {
  it('every component export has a contract (name or part) and vice versa', () => {
    const contracted = CONTRACTS.flatMap((c) => [c.name, ...(c.parts ?? [])]).sort();
    expect(componentExports).toEqual(contracted);
  });

  it('every contract has a stories file', () => {
    const missing = CONTRACTS.map((c) => kebab(c.name)).filter(
      (k) => !existsSync(join(srcDir, `components/${k}/${k}.stories.tsx`)),
    );
    expect(missing).toEqual([]);
  });

  it('the manifest lists every contract with the tokens its CSS uses', () => {
    const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as {
      components: ManifestEntry[];
    };
    expect(manifest.components.map((c) => c.name)).toEqual(CONTRACTS.map((c) => c.name));
    for (const entry of manifest.components) {
      const hasCss = existsSync(
        join(srcDir, `components/${kebab(entry.name)}/${kebab(entry.name)}.module.css`),
      );
      if (hasCss) expect(entry.tokens.length, entry.name).toBeGreaterThan(0);
      for (const t of entry.tokens) expect(t).toMatch(/^--ds-/);
    }
  });

  it('the manifest is white-label', () => {
    expect(readFileSync(manifestPath, 'utf8')).not.toMatch(/konfiqo/i);
  });
});
