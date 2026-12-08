export type TokenType =
  | 'color'
  | 'dimension'
  | 'duration'
  | 'cubicBezier'
  | 'fontFamily'
  | 'fontWeight'
  | 'number'
  | 'shadow';

/** One resolved token: its DTCG type and value (aliases already resolved). */
export interface DataToken {
  readonly type: TokenType;
  readonly value: unknown;
}

/** Token path → token. */
export type TokenMap = Readonly<Record<string, DataToken>>;

export type Mode = 'light' | 'dark';
export const MODES: readonly Mode[] = ['light', 'dark'];

/** Mode-independent tokens plus the tokens of each mode. */
export interface ThemeTokens {
  readonly shared: TokenMap;
  readonly light: TokenMap;
  readonly dark: TokenMap;
}

export interface PresetInfo {
  readonly id: string;
  readonly name: string;
}

export type PresetDiff = Partial<ThemeTokens>;

/** A React Native shadow layer (RN ≥ 0.76 `boxShadow` object form). */
export interface NativeShadow {
  readonly color: string;
  readonly offset: { readonly width: number; readonly height: number };
  readonly radius: number;
  readonly spread: number;
  readonly inset?: true;
}
