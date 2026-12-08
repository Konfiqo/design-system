import type { CompatShim } from '../src/compat/shims.ts';

/** COMPAT.md: every deprecated name and prop value, its replacement and when it goes. */
export function renderCompatDoc(shims: readonly CompatShim[]): string {
  const escape = (s: string) => s.replaceAll('|', '\\|');
  const rows = shims.map(
    (s) => `| \`${escape(s.legacy)}\` | ${escape(s.replacement)} | ${s.removeIn} |`,
  );
  return [
    '# Compatibility shims',
    '',
    '<!-- Generated from src/compat/shims.ts by `pnpm --filter @konfiqo/react compat:doc`; do not edit. -->',
    '',
    'Pages written against the vendored `@konfiqo/ui` API keep working: each legacy name or prop',
    'value below renders through the final component and logs one development warning naming its',
    'replacement. Nothing is logged when `NODE_ENV` is `production`.',
    '',
    '| Legacy | Use instead | Removed in |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}
