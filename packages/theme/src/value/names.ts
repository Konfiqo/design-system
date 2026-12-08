/**
 * Token path → CSS variable name, matching Style Dictionary's `name/kebab` as the token engine
 * uses it: `color.action.primary` → `--ds-color-action-primary`, `brandPrimary` → `brand-primary`.
 */
export function cssVarName(path: string, prefix = 'ds'): string {
  const segments = [prefix, ...path.split('.')].map((segment) =>
    segment.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  );
  return `--${segments.join('-')}`;
}
