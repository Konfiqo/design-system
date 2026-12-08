/**
 * Writes `dist/manifest.json`: every component contract plus the `--ds-*` tokens its CSS uses
 * (spec §4.7: the closed vocabulary docs and generators read).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTRACTS } from '@konfiqo/foundations';

const root = join(import.meta.dirname, '..');
const kebab = (name: string): string => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function cssOf(name: string): string {
  const dir = join(root, 'src/components', kebab(name));
  if (!existsSync(dir)) return '';
  return readdirSync(dir)
    .filter((f) => f.endsWith('.module.css'))
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .join('\n');
}

const declaredIn = (css: string): Set<string> =>
  new Set([...css.matchAll(/(--ds-[\w-]+)\s*:/g)].map((m) => m[1] ?? ''));

/** `--ds-*` variables some component declares (e.g. the shell's), as opposed to theme tokens. */
const declared = declaredIn(CONTRACTS.map((c) => cssOf(c.name)).join('\n'));

function tokensOf(name: string): string[] {
  const used = [...cssOf(name).matchAll(/var\(\s*(--ds-[\w-]+)/g)].map((m) => m[1] ?? '');
  return [...new Set(used.filter((v) => !declared.has(v)))].sort();
}

const components = CONTRACTS.map((c) => ({
  name: c.name,
  description: c.description,
  parts: c.parts ?? [],
  props: c.props,
  example: c.example,
  tokens: tokensOf(c.name),
  /** CSS variables the component sets for consumers (e.g. --ds-shell-topbar-height). */
  cssVariables: [...declaredIn(cssOf(c.name))].sort(),
}));

writeFileSync(join(root, 'dist/manifest.json'), `${JSON.stringify({ components }, null, 2)}\n`);
console.log(`manifest: ${String(components.length)} component(s)`);
