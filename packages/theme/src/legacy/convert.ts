import { checkContrast, newContrastFailures } from '../contrast.js';
import { PRESET_IDS, presetTokens } from '../data.js';
import { OVERRIDE_PATHS } from '../document/allowlist.js';
import { MONO_FONTS, SANS_FONTS } from '../document/fonts.js';
import { MOTION_LEVELS, type OverrideSection, type ThemeDocument } from '../document/schema.js';
import { BASE, COMPAT, LEGACY_VALUE_CHANGES } from '../generated/data.js';
import { toCssVariables } from '../output/css.js';
import { resolveTheme } from '../resolve/resolve.js';
import { MODES, type Mode, type TokenType } from '../types.js';
import { formatValue } from '../value/format.js';
import { parseValue, type ColorValue } from '../value/parse.js';
import { NAMED_COLORS } from './named-colors.js';
import type { LegacyTheme } from './types.js';
import { legacyThemeVariables } from './variables.js';

/** Something conversion could not carry over exactly; `lossy` when it changes what tenants see. */
export interface ConversionNote {
  /** `/light/--border`, `/fontFamilyMono`, … */
  path: string;
  message: string;
  lossy: boolean;
}

export interface LegacyConversion {
  document: ThemeDocument;
  notes: ConversionNote[];
  /**
   * Every legacy variable resolves to the same value (or its listed change: contrast correction or
   * identity E) and the result has no new contrast failure.
   */
  lossless: boolean;
}

export interface LegacyDiff {
  mode: Mode;
  variable: string;
  expected: string;
  resolved: string;
}

const NAME_MAX = 80;

// source: tenant/api/src/tenant-theme/tenant-theme-defaults.ts (DEFAULT_FONT_FAMILY)
const LEGACY_DEFAULT_FONT = 'Inter';

interface Target {
  path: string;
  section: OverrideSection;
  type: TokenType;
}

/** The token a legacy variable maps to, in the section that holds it for `mode`. */
function target(variable: string, mode: Mode): Target | undefined {
  const path = COMPAT[variable];
  if (path === undefined) return undefined;
  for (const section of ['shared', mode] as const) {
    const token = BASE[section][path];
    if (token) return { path, section, type: token.type };
  }
  return undefined;
}

/** CSS easing keywords as the cubic-bezier() they stand for. */
const EASING_KEYWORDS: Readonly<Record<string, string>> = {
  ease: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  'ease-in': 'cubic-bezier(0.42, 0, 1, 1)',
  'ease-out': 'cubic-bezier(0, 0, 0.58, 1)',
  'ease-in-out': 'cubic-bezier(0.42, 0, 0.58, 1)',
  linear: 'cubic-bezier(0, 0, 1, 1)',
};

/**
 * A legacy value as document text. The old CSS accepted keywords the document does not:
 * named colors (also inside a shadow) become hex, `none` as a shadow becomes a transparent
 * zero shadow, and easing keywords become their cubic-bezier().
 */
function documentText(type: TokenType, text: string): string {
  const word = text.trim().toLowerCase();
  const hex = (name: string): string | undefined => {
    const key = name.toLowerCase();
    return Object.hasOwn(NAMED_COLORS, key) ? NAMED_COLORS[key] : undefined;
  };
  if (type === 'color') return hex(word) ?? text;
  if (type === 'shadow') {
    if (word === 'none') return '0 0 0 0 transparent';
    return text.replace(/\b[a-z]+\b/gi, (name) => hex(name) ?? name);
  }
  if (type === 'cubicBezier' && Object.hasOwn(EASING_KEYWORDS, word)) {
    return EASING_KEYWORDS[word] ?? text;
  }
  return text;
}

/** Parses a legacy value as a document value of `type`. */
const parseLegacy = (type: TokenType, text: string) => parseValue(type, documentText(type, text));

/** Canonical text of a value of `type` (so `#FFF` equals `rgb(255, 255, 255)`); raw text if it does not parse. */
function canonical(type: TokenType | undefined, text: string): string {
  if (type === undefined) return text.trim();
  const parsed = parseLegacy(type, text);
  return parsed.ok ? formatValue(type, parsed.value) : text.trim();
}

/**
 * Variables `brand.primary` derives (action, ring, accent and sidebar colours). On a row with its
 * own primary, an untouched one is left to that derivation instead of taking the preset's
 * identity-E value (the default's blue accents would clash with the brand).
 */
const BRAND_DERIVED = new Set([
  '--primary',
  '--primary-foreground',
  '--ring',
  '--accent',
  '--accent-foreground',
  '--sidebar-primary',
  '--sidebar-primary-foreground',
  '--sidebar-accent',
  '--sidebar-accent-foreground',
  '--sidebar-ring',
]);

export interface ExpectedOptions {
  /** The converted document sets `brand.primary`: brand-derived variables the row did not change are left out. */
  readonly branded?: boolean;
}

/**
 * The variables a converted theme must reproduce: what the backoffice shows for `theme`, with the
 * preset's listed value changes (WCAG AA corrections, identity E) applied where the row still
 * holds the old preset value. With `branded`, untouched brand-derived variables are omitted.
 */
export function expectedLegacyVariables(
  theme: LegacyTheme,
  preset: string,
  mode: Mode,
  options: ExpectedOptions = {},
): Record<string, string> {
  const vars = legacyThemeVariables(theme, mode);
  const derived = new Set<string>();
  for (const c of LEGACY_VALUE_CHANGES) {
    if (c.preset !== preset || c.mode !== mode) continue;
    const value = vars[c.variable];
    const type = target(c.variable, mode)?.type;
    if (value !== undefined && canonical(type, value) === canonical(type, c.legacy)) {
      if (options.branded === true && c.reason === 'identity-e' && BRAND_DERIVED.has(c.variable))
        derived.add(c.variable);
      else vars[c.variable] = c.corrected;
    }
  }
  return Object.fromEntries(Object.entries(vars).filter(([name]) => !derived.has(name)));
}

/** Variables whose resolved value differs from what the legacy row shows. Empty: no visual diff. */
export function compareLegacyConversion(theme: LegacyTheme, document: ThemeDocument): LegacyDiff[] {
  const resolved = resolveTheme(document);
  const diffs: LegacyDiff[] = [];
  for (const mode of MODES) {
    const actual = toCssVariables(resolved, mode);
    for (const [variable, expected] of Object.entries(
      expectedLegacyVariables(theme, document.preset, mode, {
        branded: document.brand?.primary !== undefined,
      }),
    )) {
      const type = target(variable, mode)?.type;
      const value = actual[variable] ?? '';
      if (type === undefined || canonical(type, expected) !== canonical(type, value)) {
        diffs.push({ mode, variable, expected, resolved: value });
      }
    }
  }
  return diffs;
}

interface Candidate {
  document: ThemeDocument;
  notes: ConversionNote[];
  overrides: number;
}

function candidate(
  theme: LegacyTheme,
  common: Omit<ThemeDocument, 'preset'>,
  preset: string,
): Candidate {
  const doc: ThemeDocument = { ...common, preset };
  const notes: ConversionNote[] = [];

  // The primary the row should show: its own value, or the preset's corrected one.
  const legacyPrimary = expectedLegacyVariables(theme, preset, 'light')['--primary'] ?? '';
  const primary = parseLegacy('color', legacyPrimary);
  if (primary.ok) {
    const presetPrimary = toCssVariables(resolveTheme(doc), 'light')['--primary'] ?? '';
    const text = formatValue('color', primary.value);
    // A brand primary must be opaque; a see-through primary is left to the override pass.
    const { alpha } = primary.value as ColorValue;
    const opaque = alpha === undefined || alpha === 1;
    if (opaque && text !== canonical('color', presetPrimary)) doc.brand = { primary: text };
  }

  const resolved = resolveTheme(doc);
  const overrides: Partial<Record<OverrideSection, Record<string, string>>> = {};
  let count = 0;
  for (const mode of MODES) {
    const actual = toCssVariables(resolved, mode);
    const branded = doc.brand?.primary !== undefined;
    for (const [variable, value] of Object.entries(
      expectedLegacyVariables(theme, preset, mode, { branded }),
    )) {
      const at = `/${mode}/${variable}`;
      const t = target(variable, mode);
      if (!t) {
        notes.push({ path: at, message: `no theme token holds ${variable}`, lossy: true });
        continue;
      }
      const parsed = parseLegacy(t.type, value);
      if (!parsed.ok) {
        notes.push({
          path: at,
          message: `"${value}" is not a ${t.type}: ${parsed.message}`,
          lossy: true,
        });
        continue;
      }
      const text = formatValue(t.type, parsed.value);
      if (text === canonical(t.type, actual[variable] ?? '')) continue;
      if (!OVERRIDE_PATHS[t.section].includes(t.path)) {
        notes.push({ path: at, message: `${t.path} cannot be overridden`, lossy: true });
        continue;
      }
      const section = (overrides[t.section] ??= {});
      if (section[t.path] === undefined) count += 1;
      section[t.path] = text;
    }
  }
  if (count > 0) doc.overrides = overrides;
  return { document: doc, notes, overrides: count };
}

/**
 * Converts a stored legacy theme into a theme document: the preset needing the fewest overrides,
 * the legacy primary as brand primary, allowlisted fonts, the motion level, and an override for
 * every legacy variable the preset does not already reproduce. Never throws for row content.
 */
export function fromLegacyTheme(theme: LegacyTheme, name: string): LegacyConversion {
  const notes: ConversionNote[] = [];
  const trimmed = name.trim() === '' ? 'Theme' : name.trim();
  if (trimmed.length > NAME_MAX) {
    notes.push({
      path: '/name',
      message: `shortened to ${String(NAME_MAX)} characters`,
      lossy: false,
    });
  }
  const common: Omit<ThemeDocument, 'preset'> = {
    schemaVersion: 1,
    name: trimmed.slice(0, NAME_MAX),
  };

  const typography: NonNullable<ThemeDocument['typography']> = {};
  // The old default font is what every untouched row stores: it takes the preset's font.
  if (theme.fontFamily != null && theme.fontFamily !== LEGACY_DEFAULT_FONT) {
    if ((SANS_FONTS as readonly string[]).includes(theme.fontFamily)) {
      typography.fontFamily = theme.fontFamily as (typeof SANS_FONTS)[number];
    } else {
      notes.push({
        path: '/fontFamily',
        message: `"${theme.fontFamily}" is not an offered font; the preset font is used`,
        lossy: false,
      });
    }
  }
  if (theme.fontFamilyMono != null) {
    if ((MONO_FONTS as readonly string[]).includes(theme.fontFamilyMono)) {
      typography.fontFamilyMono = theme.fontFamilyMono as (typeof MONO_FONTS)[number];
    } else {
      notes.push({
        path: '/fontFamilyMono',
        message: `"${theme.fontFamilyMono}" is not an offered font; the preset font is used`,
        lossy: false,
      });
    }
  }
  if (Object.keys(typography).length > 0) common.typography = typography;

  if (theme.motionLevel != null) {
    if ((MOTION_LEVELS as readonly string[]).includes(theme.motionLevel)) {
      if (theme.motionLevel !== 'standard') {
        common.motion = { level: theme.motionLevel as (typeof MOTION_LEVELS)[number] };
      }
    } else {
      notes.push({
        path: '/motionLevel',
        message: `"${theme.motionLevel}" is not a motion level; standard is used`,
        lossy: false,
      });
    }
  }

  let best: Candidate | undefined;
  for (const preset of PRESET_IDS) {
    const next = candidate(theme, common, preset);
    const score = (c: Candidate) => c.notes.length * 1000 + c.overrides;
    if (!best || score(next) < score(best)) best = next;
  }
  if (!best) throw new Error('no presets');

  const all = [...notes, ...best.notes];
  const diffs = compareLegacyConversion(theme, best.document);
  for (const d of diffs) {
    const path = `/${d.mode}/${d.variable}`;
    if (!all.some((n) => n.path === path)) {
      all.push({
        path,
        message: `resolves to "${d.resolved}", expected "${d.expected}"`,
        lossy: true,
      });
    }
  }
  // Kept tenant values over changed preset surfaces (identity E canvas, ambient fields) can drop
  // below AA: every pair the preset itself passes is reported.
  const failures = newContrastFailures(
    checkContrast(presetTokens(best.document.preset)),
    checkContrast(resolveTheme(best.document)),
  );
  for (const f of failures) {
    all.push({
      path: `/contrast/${f.mode}/${f.text}/${f.surface}`,
      message: `${f.text} on ${f.surface} is ${String(f.ratio)}:1, below ${String(f.required)}:1`,
      lossy: true,
    });
  }
  return {
    document: best.document,
    notes: all,
    lossless: diffs.length === 0 && !all.some((n) => n.lossy),
  };
}

/**
 * A pre-1.5 client's edit applied to an existing document: `before` is the legacy theme the
 * client was shown for `document`, `after` what it sent back. Only what changed is written —
 * a font, the motion level, or an override per changed variable — so choices the legacy
 * fields cannot express (popover, input, ring, brand ramps) survive.
 */
export function applyLegacyEditToDocument(
  document: ThemeDocument,
  before: LegacyTheme,
  after: LegacyTheme,
): LegacyConversion {
  const doc = JSON.parse(JSON.stringify(document)) as ThemeDocument; // plain JSON: a deep copy
  const notes: ConversionNote[] = [];

  const font = (key: 'fontFamily' | 'fontFamilyMono', offered: readonly string[]) => {
    const value = after[key];
    if (value == null || value === before[key]) return;
    if (offered.includes(value)) {
      doc.typography = { ...doc.typography, [key]: value };
    } else {
      notes.push({
        path: `/${key}`,
        message: `"${value}" is not an offered font; the theme keeps its font`,
        lossy: false,
      });
    }
  };
  font('fontFamily', SANS_FONTS);
  font('fontFamilyMono', MONO_FONTS);

  if (after.motionLevel != null && after.motionLevel !== before.motionLevel) {
    if ((MOTION_LEVELS as readonly string[]).includes(after.motionLevel)) {
      doc.motion = { ...doc.motion, level: after.motionLevel as (typeof MOTION_LEVELS)[number] };
    } else {
      notes.push({
        path: '/motionLevel',
        message: `"${after.motionLevel}" is not a motion level`,
        lossy: false,
      });
    }
  }

  const changed: { mode: Mode; variable: string; type: TokenType; text: string }[] = [];
  for (const mode of MODES) {
    const was = legacyThemeVariables(before, mode);
    const now = legacyThemeVariables(after, mode);
    for (const variable of new Set([...Object.keys(was), ...Object.keys(now)])) {
      const value = now[variable];
      // A pre-1.5 client cannot remove a variable (it sends fewer chart colors than it was
      // shown): what it no longer sends keeps its document value.
      if (value === undefined) continue;
      const t = target(variable, mode);
      if (canonical(t?.type, value) === canonical(t?.type, was[variable] ?? '')) continue;
      const at = `/${mode}/${variable}`;
      if (!t) {
        notes.push({ path: at, message: `no theme token holds ${variable}`, lossy: true });
        continue;
      }
      const parsed = parseLegacy(t.type, value);
      if (!parsed.ok) {
        notes.push({
          path: at,
          message: `"${value}" is not a ${t.type}: ${parsed.message}`,
          lossy: true,
        });
        continue;
      }
      if (!OVERRIDE_PATHS[t.section].includes(t.path)) {
        notes.push({ path: at, message: `${t.path} cannot be overridden`, lossy: true });
        continue;
      }
      const text = formatValue(t.type, parsed.value);
      doc.overrides = {
        ...doc.overrides,
        [t.section]: { ...doc.overrides?.[t.section], [t.path]: text },
      };
      changed.push({ mode, variable, type: t.type, text });
    }
  }

  // Every change must show: the motion level, for one, can mask a duration override.
  const resolved = resolveTheme(doc);
  for (const { mode, variable, type, text } of changed) {
    const shown = toCssVariables(resolved, mode)[variable] ?? '';
    if (canonical(type, shown) !== text) {
      notes.push({
        path: `/${mode}/${variable}`,
        message: `resolves to ${shown}, not ${text}`,
        lossy: true,
      });
    }
  }
  return { document: doc, notes, lossless: !notes.some((n) => n.lossy) };
}
