/** A DTCG whole-value alias: `{group.token}`. */
export function isAlias(value: unknown): value is string {
  return typeof value === 'string' && /^\{[^{}]+\}$/.test(value);
}

export function aliasTarget(alias: string): string {
  return alias.slice(1, -1);
}
