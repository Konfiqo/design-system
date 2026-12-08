/** DTCG token types the engine accepts. */
export type TokenType =
  | 'color'
  | 'dimension'
  | 'duration'
  | 'cubicBezier'
  | 'fontFamily'
  | 'fontWeight'
  | 'number'
  | 'shadow';

export const TOKEN_TYPES: readonly TokenType[] = [
  'color',
  'dimension',
  'duration',
  'cubicBezier',
  'fontFamily',
  'fontWeight',
  'number',
  'shadow',
];

/** One token after flattening: `path` is the dot-joined group path. */
export interface FlatToken {
  readonly path: string;
  readonly type: TokenType;
  readonly value: unknown;
  /** Absolute path of the file that defined (or last overrode) the token. */
  readonly file: string;
  readonly description?: string;
}

export interface Issue {
  readonly file: string;
  /** Token path, config key, or '' for file-level problems. */
  readonly path: string;
  readonly message: string;
}

export interface PresetConfig {
  readonly id: string;
  readonly name: string;
  readonly shared: readonly string[];
  readonly light: readonly string[];
  readonly dark: readonly string[];
}

export interface TokenConfig {
  readonly prefix: string;
  readonly selectors: { readonly light: string; readonly dark: string; readonly compat: string };
  readonly base: {
    readonly shared: readonly string[];
    readonly light: readonly string[];
    readonly dark: readonly string[];
  };
  readonly presets: readonly PresetConfig[];
  readonly defaultPreset: string;
  /** Legacy CSS variable → token path, in output order. */
  readonly compat: Readonly<Record<string, string>>;
  /** Absolute path of the compat file, for error messages. */
  readonly compatFile: string;
  readonly configDir: string;
}
