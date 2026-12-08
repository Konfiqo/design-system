import StyleDictionary from 'style-dictionary';
import type { DesignToken, DesignTokens } from 'style-dictionary/types';
import { formatCssValue } from './format.js';
import type { Issue } from './model.js';
import type { ResolvedToken } from './resolve.js';

const byPath = (a: ResolvedToken, b: ResolvedToken): number =>
  a.path < b.path ? -1 : a.path > b.path ? 1 : 0;

/** Nested DTCG tree of pre-formatted values, keys inserted in sorted path order. */
export function toTree(tokens: Iterable<ResolvedToken>): DesignTokens {
  const root: DesignTokens = {};
  for (const token of [...tokens].sort(byPath)) {
    const segments = token.path.split('.');
    let node = root;
    for (const segment of segments.slice(0, -1)) {
      const next = node[segment];
      const child: DesignTokens = typeof next === 'object' ? next : {};
      node[segment] = child;
      node = child;
    }
    const leaf: DesignToken = {
      $type: token.type,
      $value: formatCssValue(token.type, token.value),
    };
    node[segments[segments.length - 1] ?? ''] = leaf;
  }
  return root;
}

/** Token path → CSS variable name, as Style Dictionary's `name/kebab` produces it. */
export async function cssNames(
  prefix: string,
  tokens: Iterable<ResolvedToken>,
): Promise<Map<string, string>> {
  const sd = new StyleDictionary({
    tokens: toTree(tokens),
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: { css: { prefix, transforms: ['name/kebab'] } },
  });
  const platform = await sd.getPlatformTokens('css');
  return new Map(platform.allTokens.map((t) => [t.path.join('.'), `--${t.name}`]));
}

/**
 * Two token paths must never produce the same CSS variable (e.g. `brandPrimary` and
 * `brand.primary`). Earlier groups win: shared tokens first, then the mode's tokens, each in
 * sorted path order; every later token with a taken name is an issue.
 */
export async function nameCollisions(
  prefix: string,
  groups: readonly (readonly ResolvedToken[])[],
): Promise<Issue[]> {
  const ordered = groups.flatMap((group) => [...group].sort(byPath));
  const names = await cssNames(prefix, ordered);
  const owner = new Map<string, string>();
  const issues: Issue[] = [];
  for (const token of ordered) {
    const name = names.get(token.path);
    if (name === undefined) continue;
    const first = owner.get(name);
    if (first === undefined) {
      owner.set(name, token.path);
      continue;
    }
    issues.push({
      file: token.file,
      path: token.path,
      message: `CSS variable ${name} is also produced by "${first}"`,
    });
  }
  return issues;
}
