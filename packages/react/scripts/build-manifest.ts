/**
 * Writes `dist/manifest.json`: every component contract plus the `--ds-*` tokens its CSS uses
 * (spec §4.7: the closed vocabulary docs and generators read).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTRACTS } from '@konfiqo/foundations';

const root = join(import.meta.dirname, '..');
const kebab = (name: string): string => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

function tokensOf(name: string): string[] {
  const dir = join(root, 'src/components', kebab(name));
  if (!existsSync(dir)) return [];
  const css = readdirSync(dir)
    .filter((f) => f.endsWith('.module.css'))
    .map((f) => readFileSync(join(dir, f), 'utf8'))
    .join('\n');
  return [...new Set([...css.matchAll(/var\(\s*(--ds-[\w-]+)/g)].map((m) => m[1] ?? ''))].sort();
}

const components = CONTRACTS.map((c) => ({
  name: c.name,
  description: c.description,
  parts: c.parts ?? [],
  props: c.props,
  example: c.example,
  tokens: tokensOf(c.name),
}));

writeFileSync(join(root, 'dist/manifest.json'), `${JSON.stringify({ components }, null, 2)}\n`);
console.log(`manifest: ${String(components.length)} component(s)`);
