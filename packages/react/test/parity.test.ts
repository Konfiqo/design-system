import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTRACTS } from '@konfiqo/foundations';
import { COMPAT_SHIMS } from '../src/compat/shims.js';
import { describe, expect, it } from 'vitest';
import * as api from '../src/index.js';
import { srcDir, tokenVariables } from './css-lint.js';

/** Exports that are not components of the closed vocabulary. */
const INFRASTRUCTURE = new Set(['DesignSystemProvider']);
/** Deprecated @konfiqo/ui names, recorded in COMPAT_SHIMS rather than in contracts. */
const DEPRECATED = new Set(COMPAT_SHIMS.flatMap((s) => (s.export ? [s.export] : [])));
export const kebab = (name: string): string =>
  name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const componentExports = Object.entries(api)
  .filter(
    ([name, value]) =>
      /^[A-Z]/.test(name) &&
      typeof value === 'function' &&
      !INFRASTRUCTURE.has(name) &&
      !DEPRECATED.has(name),
  )
  .map(([name]) => name)
  .sort();

interface ManifestEntry {
  name: string;
  tokens: string[];
  cssVariables: string[];
}
const manifestPath = join(import.meta.dirname, '../dist/manifest.json');

describe('contracts, exports, stories and manifest agree', () => {
  it('every component export has a contract (name or part) and vice versa', () => {
    const contracted = CONTRACTS.flatMap((c) => [c.name, ...(c.parts ?? [])]).sort();
    expect(componentExports).toEqual(contracted);
  });

  it('deprecated exports are exactly the COMPAT_SHIMS exports and never a contract name', () => {
    const exported = Object.keys(api).filter((name) => DEPRECATED.has(name));
    expect(exported.sort()).toEqual([...DEPRECATED].sort());
    const contracted = new Set(CONTRACTS.flatMap((c) => [c.name, ...(c.parts ?? [])]));
    expect([...DEPRECATED].filter((name) => contracted.has(name))).toEqual([]);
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
    expect(manifest.components.find((c) => c.name === 'Stack')?.tokens).toContain('--ds-space-4');
    expect(manifest.components.find((c) => c.name === 'AppShell')?.cssVariables).toEqual([
      '--ds-shell-sidebar-width',
      '--ds-shell-topbar-height',
      '--ds-shell-viewport-height',
    ]);
    const tokens = tokenVariables();
    for (const entry of manifest.components) {
      for (const t of entry.tokens) expect(tokens.has(t), `${entry.name}: ${t}`).toBe(true);
    }
  });

  it('the manifest is white-label', () => {
    expect(readFileSync(manifestPath, 'utf8')).not.toMatch(/konfiqo/i);
  });
});
