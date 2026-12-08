import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { walk } from './css-lint.js';

const dist = join(import.meta.dirname, '../dist');

describe('white-label output', () => {
  it('styles.css has only ds- classes and no vendor name', () => {
    const css = readFileSync(join(dist, 'styles.css'), 'utf8');
    expect(css).not.toMatch(/konfiqo/i);
    expect(css.startsWith('@layer ds')).toBe(true);
    const classes = [
      ...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/\.(-?[_a-zA-Z][\w-]*)/g),
    ].map((m) => m[1] ?? '');
    expect(classes.length).toBeGreaterThan(0);
    expect(classes.filter((c) => !c.startsWith('ds-'))).toEqual([]);
  });

  it('compiled JavaScript names the vendor only as a package name', () => {
    for (const f of walk(dist, (p) => p.endsWith('.js'))) {
      // Package names (`@konfiqo/react`, in specifiers or doc comments) are npm identity, not tenant-visible text.
      const code = readFileSync(f, 'utf8').replace(/@konfiqo\/[\w-]+/g, '');
      expect(code, f).not.toMatch(/konfiqo/i);
    }
  });
});
