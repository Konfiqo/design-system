import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';

const require = createRequire(import.meta.url);
export const srcDir = join(import.meta.dirname, '../src');

export function walk(dir: string, match: (f: string) => boolean): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'generated' ? [] : walk(p, match);
    return match(p) ? [p] : [];
  });
}

export const cssModules = (): string[] => walk(srcDir, (f) => f.endsWith('.module.css')).sort();
export const rel = (f: string): string => relative(srcDir, f);

/** Variables defined in every preset, in light and in dark (or shared). */
export function tokenVariables(): Set<string> {
  const dist = join(dirname(require.resolve('@konfiqo/tokens/package.json')), 'dist/json');
  let common: Set<string> | undefined;
  for (const file of readdirSync(dist).filter((f) => f.endsWith('.json'))) {
    const t = JSON.parse(readFileSync(join(dist, file), 'utf8')) as Record<
      'shared' | 'light' | 'dark',
      Record<string, string>
    >;
    const light = new Set(Object.keys(t.light));
    const names = new Set([
      ...Object.keys(t.shared),
      ...Object.keys(t.dark).filter((n) => light.has(n)),
    ]);
    common = common ? new Set([...common].filter((n) => names.has(n))) : names;
  }
  return common ?? new Set();
}

const COLOR_LITERAL =
  /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb)\(|\b(?:white|black)\b/i;

/** Problems in one module's CSS: color literals, unknown or vendor-free variables. */
export function lintCss(css: string, tokens: Set<string>, declared: Set<string>): string[] {
  const problems: string[] = [];
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of body.matchAll(/([\w-]+)\s*:\s*([^;{}]+)/g)) {
    const [, prop = '', value = ''] = m;
    if (COLOR_LITERAL.test(value)) problems.push(`color literal in ${prop}: ${value.trim()}`);
  }
  for (const m of body.matchAll(/var\(\s*(--[\w-]+)/g)) {
    const name = m[1] ?? '';
    // Private (`--_x`) and Radix runtime variables (`--radix-select-trigger-width`) are not tokens.
    if (name.startsWith('--_') || name.startsWith('--radix-')) continue;
    if (!name.startsWith('--ds-')) problems.push(`non-design-system variable ${name}`);
    else if (!tokens.has(name) && !declared.has(name)) problems.push(`unknown token ${name}`);
  }
  return problems;
}

/** Custom properties a module declares (e.g. `--ds-shell-topbar-height`, `--_gap`). */
export function declaredVariables(css: string): string[] {
  return [...css.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1] ?? '');
}

/** The bodies of every `@media <query> { … }` block whose query contains `feature`. */
export function mediaBlocks(css: string, feature: string): string[] {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const blocks: string[] = [];
  let at = body.indexOf('@media');
  while (at !== -1) {
    const open = body.indexOf('{', at);
    if (open === -1) break;
    let depth = 1;
    let i = open + 1;
    for (; i < body.length && depth > 0; i++) {
      if (body[i] === '{') depth++;
      else if (body[i] === '}') depth--;
    }
    if (body.slice(at, open).includes(feature)) blocks.push(body.slice(open + 1, i - 1));
    at = body.indexOf('@media', i);
  }
  return blocks;
}
