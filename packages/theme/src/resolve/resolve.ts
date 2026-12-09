import { generateRamp } from '../color/ramp.js';
import { presetTokens } from '../data.js';
import type {
  DocumentIssue,
  MotionLevel,
  OverrideSection,
  ThemeDocument,
} from '../document/schema.js';
import { validateThemeDocument } from '../document/validate.js';
import type { DataToken, Mode, ThemeTokens, TokenMap } from '../types.js';
import { deepFreeze, round4 } from '../util.js';
import { parseColor, parseValue, type ColorValue } from '../value/parse.js';
import { applyAmbient } from './ambient.js';
import { applyAccent, applyNeutral, applyPrimary } from './brand.js';
import { applyFocusRing } from './focus.js';

export interface ResolvedTheme extends ThemeTokens {
  readonly motionLevel: MotionLevel;
  /** The validated, normalized document this theme was resolved from. */
  readonly document: ThemeDocument;
}

export class ThemeError extends Error {
  readonly issues: readonly DocumentIssue[];
  constructor(issues: readonly DocumentIssue[]) {
    super(issues.map((i) => `${i.path || '/'}: ${i.message}`).join('\n'));
    this.name = 'ThemeError';
    this.issues = issues;
  }
}

const SANS_FALLBACK = ['ui-sans-serif', 'system-ui', 'sans-serif'];
const MONO_FALLBACK = ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'];
const RADIUS_TOKEN = {
  none: 'radius.none',
  sm: 'radius.sm',
  md: 'radius.md',
  lg: 'radius.lg',
  full: 'radius.2xl',
};
const COMPACT_SCALE = 0.875;
/** Component radii proportional to `radius.base` (identity E: 14 · 12 · 18 · 24 · 28 px). */
const SCALED_RADII = [
  'radius.control',
  'radius.item',
  'radius.popover',
  'radius.card',
  'radius.layer',
];

interface Dimension {
  readonly value: number;
  readonly unit: string;
}
const toPx = ({ value, unit }: Dimension): number => (unit === 'rem' ? value * 16 : value);

/**
 * When the theme's `radius.base` differs from its preset's (shape option or override), every
 * component radius scales by the same ratio, so one radius input reshapes the whole theme.
 */
function scaleRadii(
  preset: TokenMap,
  shared: Record<string, DataToken>,
  set: (section: OverrideSection, path: string, value: unknown) => void,
): void {
  const before = preset['radius.base']?.value as Dimension | undefined;
  const after = shared['radius.base']?.value as Dimension | undefined;
  if (!before || !after || toPx(before) === 0 || toPx(before) === toPx(after)) return;
  const ratio = toPx(after) / toPx(before);
  for (const path of SCALED_RADII) {
    const current = preset[path]?.value as Dimension | undefined;
    if (current) set('shared', path, { value: round4(current.value * ratio), unit: current.unit });
  }
}

type Sections = Record<OverrideSection, Record<string, DataToken>>;

const color = (text: string | undefined): ColorValue | undefined =>
  text === undefined ? undefined : parseColor(text);

/**
 * Resolves a theme document: preset → brand inputs → typography, shape, density, motion →
 * overrides. Accepts any input; throws `ThemeError` with every issue if it does not validate.
 */
export function resolveTheme(input: unknown): ResolvedTheme {
  const result = validateThemeDocument(input);
  if (!result.ok) throw new ThemeError(result.issues);
  const doc = result.document;
  const preset = presetTokens(doc.preset);
  const t: Sections = {
    shared: { ...preset.shared },
    light: { ...preset.light },
    dark: { ...preset.dark },
  };

  const set = (section: OverrideSection, path: string, value: unknown): void => {
    const current = t[section][path];
    if (current) t[section][path] = { type: current.type, value };
  };
  const setColor = (mode: Mode, path: string, value: ColorValue): void => {
    set(mode, path, value);
  };

  const getColor = (mode: Mode, path: string): ColorValue | undefined =>
    t[mode][path]?.value as ColorValue | undefined;
  const tokensOf = (mode: Mode) => ({ ...t.shared, ...t[mode] });
  if (doc.brand?.neutral !== undefined)
    applyNeutral(doc.brand.neutral, setColor, getColor, tokensOf);
  const primary = color(doc.brand?.primary);
  if (primary) {
    const ink = {
      light: t.shared['color.neutral.0']?.value as ColorValue,
      dark: t.shared['color.neutral.950']?.value as ColorValue,
    };
    applyPrimary(primary, ink, setColor, set);
  }
  const accent = color(doc.brand?.accent);
  if (accent) applyAccent(generateRamp(accent), setColor);
  const ambientOpacity = (mode: Mode): number | undefined => {
    const value = t[mode]['ambient.opacity']?.value;
    return typeof value === 'number' ? value : undefined;
  };
  applyAmbient(
    primary,
    accent,
    setColor,
    getColor,
    ambientOpacity,
    doc.brand?.neutral !== undefined,
  );

  if (doc.typography?.fontFamily !== undefined)
    set('shared', 'font.family.sans', [doc.typography.fontFamily, ...SANS_FALLBACK]);
  if (doc.typography?.fontFamilyMono !== undefined)
    set('shared', 'font.family.mono', [doc.typography.fontFamilyMono, ...MONO_FALLBACK]);

  if (doc.shape?.radius !== undefined) {
    set('shared', 'radius.base', t.shared[RADIUS_TOKEN[doc.shape.radius]]?.value);
  }

  if (doc.density === 'compact') {
    for (const path of Object.keys(t.shared).filter((p) => p.startsWith('size.control.'))) {
      const { value, unit } = t.shared[path]?.value as { value: number; unit: string };
      set('shared', path, { value: round4(value * COMPACT_SCALE), unit });
    }
  }

  const motionLevel = doc.motion?.level ?? 'standard';
  if (motionLevel === 'none') {
    for (const path of ['motion.duration.fast', 'motion.duration.base', 'motion.duration.slow'])
      set('shared', path, { value: 0, unit: 'ms' });
  }
  if (motionLevel !== 'standard') set('shared', 'motion.hover-lift', { value: 0, unit: 'px' });

  for (const [section, values] of Object.entries(doc.overrides ?? {}) as [
    OverrideSection,
    Record<string, string>,
  ][]) {
    for (const [path, text] of Object.entries(values)) {
      const type = t[section][path]?.type;
      if (type === undefined) continue;
      const parsed = parseValue(type, text);
      if (parsed.ok) set(section, path, parsed.value);
    }
  }

  scaleRadii(preset.shared, t.shared, set);
  applyFocusRing(tokensOf, setColor);

  return deepFreeze({ ...t, motionLevel, document: doc });
}
