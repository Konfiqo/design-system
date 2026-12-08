import { COMPAT } from '../generated/data.js';
import type { Mode, ThemeTokens, TokenMap } from '../types.js';
import { formatValue } from '../value/format.js';
import { cssVarName } from '../value/names.js';
import { emissionOrder } from './order.js';

export interface CssOptions {
  /** Selector of the light block (shared + light tokens). Default `:root`. */
  readonly light?: string;
  /** Selector of the dark block. Default `.dark`. */
  readonly dark?: string;
  /** Selector of the legacy compatibility block, or `false` to leave it out. Default `:root, [data-ds-theme]`. */
  readonly compat?: string | false;
}

function declarations(tokens: TokenMap): string[] {
  return emissionOrder(Object.keys(tokens)).map((path) => {
    const token = tokens[path];
    return token ? `  ${cssVarName(path)}: ${formatValue(token.type, token.value)};` : '';
  });
}

const block = (selector: string, lines: readonly string[]): string =>
  `${selector} {\n${lines.join('\n')}\n}\n`;

/**
 * The theme as a stylesheet: light block (shared + light tokens), dark block, then the legacy
 * compatibility block aliasing each public legacy variable to its `--ds-*` variable.
 */
export function toCss(theme: ThemeTokens, options: CssOptions = {}): string {
  const parts = [
    block(options.light ?? ':root', declarations({ ...theme.shared, ...theme.light })),
    block(options.dark ?? '.dark', declarations(theme.dark)),
  ];
  const compat = options.compat ?? ':root, [data-ds-theme]';
  if (compat !== false) {
    parts.push(
      block(
        compat,
        Object.entries(COMPAT).map(([legacy, path]) => `  ${legacy}: var(${cssVarName(path)});`),
      ),
    );
  }
  return parts.join('\n');
}

/**
 * Every variable of one mode with its resolved value (never `var(...)`): `--ds-*` plus each legacy
 * variable. This is the map the sandbox's `useTheme()` returns.
 */
export function toCssVariables(theme: ThemeTokens, mode: Mode): Record<string, string> {
  const tokens: TokenMap = { ...theme.shared, ...theme[mode] };
  const vars: Record<string, string> = {};
  for (const path of emissionOrder(Object.keys(tokens))) {
    const token = tokens[path];
    if (token) vars[cssVarName(path)] = formatValue(token.type, token.value);
  }
  for (const [legacy, path] of Object.entries(COMPAT)) {
    const value = vars[cssVarName(path)];
    if (value !== undefined) vars[legacy] = value;
  }
  return vars;
}
