import { aliasTarget, isAlias } from './alias.js';
import { isRecord } from './json.js';
import type { FlatToken, Issue, TokenType } from './model.js';

export interface ResolvedToken extends FlatToken {
  /** The direct alias target when this token's own value was an alias. */
  readonly aliasOf?: string;
}

const SHADOW_FIELD_TYPES: Readonly<Record<string, TokenType>> = {
  color: 'color',
  offsetX: 'dimension',
  offsetY: 'dimension',
  blur: 'dimension',
  spread: 'dimension',
};

/**
 * Dereferences every alias, including aliases inside shadow layers. Alias chains are walked
 * iteratively, so chain length never grows the call stack. Each cycle is reported once, on the
 * first token (in sorted order) that reaches it; tokens that depend on a broken token are left
 * out of `resolved` without extra issues.
 */
export function resolveAliases(tokens: ReadonlyMap<string, FlatToken>): {
  resolved: Map<string, ResolvedToken>;
  issues: Issue[];
} {
  const resolved = new Map<string, ResolvedToken>();
  const failed = new Set<string>();
  const issues: Issue[] = [];
  const reportedCycles = new Set<string>();

  const issue = (token: FlatToken, message: string): void => {
    issues.push({ file: token.file, path: token.path, message });
  };

  /** Checks that `owner` may reference `targetPath` as `expected`; returns the target or undefined. */
  const reference = (
    owner: FlatToken,
    targetPath: string,
    expected: TokenType,
  ): FlatToken | undefined => {
    const target = tokens.get(targetPath);
    if (target === undefined) {
      issue(owner, `references missing token "${targetPath}"`);
      return undefined;
    }
    if (target.type !== expected) {
      issue(owner, `references "${targetPath}" of type ${target.type}, expected ${expected}`);
      return undefined;
    }
    return target;
  };

  /** Resolves aliases nested inside a literal composite value. */
  const resolveLiteral = (token: FlatToken): { ok: boolean; value: unknown } => {
    if (token.type !== 'shadow') return { ok: true, value: token.value };
    let ok = true;
    const resolveLayer = (layer: unknown): unknown => {
      if (!isRecord(layer)) return layer;
      const out: Record<string, unknown> = { ...layer };
      for (const [field, expected] of Object.entries(SHADOW_FIELD_TYPES)) {
        const raw = layer[field];
        if (!isAlias(raw)) continue;
        const targetPath = aliasTarget(raw);
        const target = reference(token, targetPath, expected);
        const value = target === undefined ? undefined : resolvePath(targetPath);
        if (value === undefined) ok = false;
        else out[field] = value.value;
      }
      return out;
    };
    const value = Array.isArray(token.value)
      ? token.value.map(resolveLayer)
      : resolveLayer(token.value);
    return { ok, value };
  };

  function resolvePath(start: string): ResolvedToken | undefined {
    const done = resolved.get(start);
    if (done !== undefined) return done;
    if (failed.has(start)) return undefined;

    // Walk the alias chain iteratively.
    const chain: FlatToken[] = [];
    const onChain = new Map<string, number>();
    let current = tokens.get(start);
    let base: ResolvedToken | undefined;
    while (current !== undefined) {
      onChain.set(current.path, chain.length);
      chain.push(current);
      if (!isAlias(current.value)) {
        const literal = resolveLiteral(current);
        base = literal.ok ? { ...current, value: literal.value } : undefined;
        if (base !== undefined) resolved.set(current.path, base);
        else failed.add(current.path);
        chain.pop();
        break;
      }
      const targetPath = aliasTarget(current.value);
      const cycleStart = onChain.get(targetPath);
      if (cycleStart !== undefined) {
        const cycle = chain.slice(cycleStart).map((t) => t.path);
        const key = [...cycle].sort().join('\u0000');
        if (!reportedCycles.has(key)) {
          reportedCycles.add(key);
          const first = chain[cycleStart];
          if (first !== undefined) {
            issue(first, `circular reference: ${[...cycle, targetPath].join(' -> ')}`);
          }
        }
        break;
      }
      const target = reference(current, targetPath, current.type);
      if (target === undefined) break;
      const known = resolved.get(targetPath);
      if (known !== undefined) {
        base = known;
        break;
      }
      if (failed.has(targetPath)) break;
      current = target;
    }

    // Unwind: every token on the chain takes the base value, or fails with it.
    let next: string | undefined = base?.path;
    for (const token of chain.reverse()) {
      if (base === undefined || next === undefined) {
        failed.add(token.path);
        continue;
      }
      base = { ...token, value: base.value, aliasOf: next };
      resolved.set(token.path, base);
      next = token.path;
    }
    return resolved.get(start);
  }

  for (const path of [...tokens.keys()].sort()) resolvePath(path);
  return { resolved, issues };
}
