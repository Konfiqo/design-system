/** Named spacing steps → `--ds-space-<value>`. */
export const SPACE_STEPS = Object.freeze({
  none: '0',
  xs: '1',
  sm: '2',
  md: '4',
  lg: '6',
  xl: '8',
  '2xl': '12',
} as const);
export type SpaceStep = keyof typeof SPACE_STEPS;

/** Control heights → `--ds-size-control-<size>`. */
export const CONTROL_SIZES = Object.freeze(['sm', 'md', 'lg'] as const);
export type ControlSize = (typeof CONTROL_SIZES)[number];

/** Semantic tones: `brand` → action primary, `danger` → status error, others → status roles. */
export const TONES = Object.freeze([
  'neutral',
  'brand',
  'info',
  'success',
  'warning',
  'danger',
] as const);
export type Tone = (typeof TONES)[number];
