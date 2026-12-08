import { NEUTRAL_NAMES } from '../color/ramp.js';
import { isPresetId } from '../data.js';
import { isRecord } from '../util.js';
import { formatValue } from '../value/format.js';
import { parseColor, parseValue } from '../value/parse.js';
import { OVERRIDE_PATHS, overrideType } from './allowlist.js';
import { MONO_FONTS, SANS_FONTS } from './fonts.js';
import {
  DENSITIES,
  MOTION_LEVELS,
  OVERRIDE_SECTIONS,
  RADIUS_OPTIONS,
  type DocumentIssue,
  type OverrideSection,
  type ThemeDocument,
} from './schema.js';

export type ValidationResult =
  { ok: true; document: ThemeDocument } | { ok: false; issues: DocumentIssue[] };

const pointer = (...segments: string[]): string =>
  segments.map((s) => `/${s.replace(/~/g, '~0').replace(/\//g, '~1')}`).join('');

/** Issues returned at most; bounds the work and the response for hostile input. */
export const MAX_ISSUES = 50;

class Collector {
  readonly issues: DocumentIssue[] = [];
  add(path: string, message: string): void {
    if (this.issues.length < MAX_ISSUES) this.issues.push({ path, message });
    else if (this.issues.length === MAX_ISSUES)
      this.issues.push({
        path: '',
        message: `too many issues; showing the first ${String(MAX_ISSUES)}`,
      });
  }
  /** Reports keys outside `allowed`; returns the object, or undefined (reported) if not an object. */
  object(
    value: unknown,
    path: string,
    allowed: readonly string[],
  ): Record<string, unknown> | undefined {
    if (!isRecord(value)) {
      this.add(path, 'expected an object');
      return undefined;
    }
    for (const key of Object.keys(value)) {
      if (!allowed.includes(key)) this.add(`${path}${pointer(key)}`, 'unknown property');
    }
    return value;
  }
  oneOf<T extends string>(value: unknown, path: string, options: readonly T[]): T | undefined {
    if (typeof value === 'string' && (options as readonly string[]).includes(value))
      return value as T;
    this.add(path, `expected one of ${options.join(', ')}`);
    return undefined;
  }
}

function brandColor(c: Collector, value: unknown, path: string): string | undefined {
  const color = parseColor(value);
  if (!color) {
    const result = parseValue('color', value);
    c.add(path, result.ok ? 'expected a color' : result.message);
    return undefined;
  }
  if (color.alpha !== undefined && color.alpha < 1) {
    c.add(path, 'expected an opaque color');
    return undefined;
  }
  return formatValue('color', color);
}

function font<T extends string>(
  c: Collector,
  value: unknown,
  path: string,
  fonts: readonly T[],
): T | undefined {
  if (typeof value === 'string' && (fonts as readonly string[]).includes(value)) return value as T;
  c.add(path, `unsupported font "${String(value)}"`);
  return undefined;
}

const otherSection = (path: string): OverrideSection | undefined =>
  OVERRIDE_SECTIONS.find((s) => OVERRIDE_PATHS[s].includes(path));

function overrides(c: Collector, value: unknown): ThemeDocument['overrides'] {
  const input = c.object(value, '/overrides', OVERRIDE_SECTIONS);
  if (!input) return undefined;
  const out: NonNullable<ThemeDocument['overrides']> = {};
  for (const section of OVERRIDE_SECTIONS) {
    if (input[section] === undefined) continue;
    const base = pointer('overrides', section);
    const entries = c.object(
      input[section],
      base,
      Object.keys(isRecord(input[section]) ? input[section] : {}),
    );
    if (!entries) continue;
    const values: Record<string, string> = {};
    for (const [path, raw] of Object.entries(entries)) {
      const at = `${base}${pointer(path)}`;
      const type = OVERRIDE_PATHS[section].includes(path) ? overrideType(section, path) : undefined;
      if (type === undefined) {
        const home = otherSection(path);
        if (home === 'shared')
          c.add(at, `"${path}" is mode-independent: set it under /overrides/shared`);
        else if (home !== undefined)
          c.add(
            at,
            `"${path}" depends on the mode: set it under /overrides/light and /overrides/dark`,
          );
        else c.add(at, `"${path}" cannot be overridden`);
        continue;
      }
      const parsed = parseValue(type, raw);
      if (!parsed.ok) c.add(at, parsed.message);
      else if (path.startsWith('radius.') && (parsed.value as { value: number }).value < 0)
        c.add(at, 'expected a length of 0 or more');
      else values[path] = formatValue(type, parsed.value);
    }
    out[section] = values;
  }
  return out;
}

const FIELDS = [
  'schemaVersion',
  'name',
  'preset',
  'brand',
  'typography',
  'shape',
  'density',
  'motion',
  'overrides',
];

/** Validates and normalizes a theme document; returns every issue at once. */
export function validateThemeDocument(input: unknown): ValidationResult {
  const c = new Collector();
  if (!isRecord(input))
    return { ok: false, issues: [{ path: '', message: 'expected a theme document object' }] };

  if (input['schemaVersion'] !== 1) c.add('/schemaVersion', 'expected 1');
  const name = input['name'];
  const validName = typeof name === 'string' && name.trim().length >= 1 && name.length <= 80;
  if (!validName) c.add('/name', 'expected a name of 1 to 80 characters');
  const preset = input['preset'];
  if (typeof preset !== 'string' || !isPresetId(preset))
    c.add('/preset', `unknown preset "${String(preset)}"`);

  const doc: ThemeDocument = {
    schemaVersion: 1,
    name: validName ? name : '',
    preset: typeof preset === 'string' ? preset : '',
  };

  if (input['brand'] !== undefined) {
    const brand = c.object(input['brand'], '/brand', ['primary', 'neutral', 'accent']);
    if (brand) {
      const out: NonNullable<ThemeDocument['brand']> = {};
      if (brand['primary'] !== undefined) {
        const v = brandColor(c, brand['primary'], '/brand/primary');
        if (v !== undefined) out.primary = v;
      }
      if (brand['neutral'] !== undefined) {
        const v = c.oneOf(brand['neutral'], '/brand/neutral', NEUTRAL_NAMES);
        if (v !== undefined) out.neutral = v;
      }
      if (brand['accent'] !== undefined) {
        const v = brandColor(c, brand['accent'], '/brand/accent');
        if (v !== undefined) out.accent = v;
      }
      doc.brand = out;
    }
  }

  if (input['typography'] !== undefined) {
    const t = c.object(input['typography'], '/typography', ['fontFamily', 'fontFamilyMono']);
    if (t) {
      const out: NonNullable<ThemeDocument['typography']> = {};
      if (t['fontFamily'] !== undefined) {
        const v = font(c, t['fontFamily'], '/typography/fontFamily', SANS_FONTS);
        if (v !== undefined) out.fontFamily = v;
      }
      if (t['fontFamilyMono'] !== undefined) {
        const v = font(c, t['fontFamilyMono'], '/typography/fontFamilyMono', MONO_FONTS);
        if (v !== undefined) out.fontFamilyMono = v;
      }
      doc.typography = out;
    }
  }

  if (input['shape'] !== undefined) {
    const s = c.object(input['shape'], '/shape', ['radius']);
    if (s) {
      doc.shape = {};
      if (s['radius'] !== undefined) {
        const v = c.oneOf(s['radius'], '/shape/radius', RADIUS_OPTIONS);
        if (v !== undefined) doc.shape.radius = v;
      }
    }
  }

  if (input['density'] !== undefined) {
    const v = c.oneOf(input['density'], '/density', DENSITIES);
    if (v !== undefined) doc.density = v;
  }

  if (input['motion'] !== undefined) {
    const m = c.object(input['motion'], '/motion', ['level']);
    if (m) {
      doc.motion = {};
      if (m['level'] !== undefined) {
        const v = c.oneOf(m['level'], '/motion/level', MOTION_LEVELS);
        if (v !== undefined) doc.motion.level = v;
      }
    }
  }

  if (input['overrides'] !== undefined) {
    const o = overrides(c, input['overrides']);
    if (o !== undefined) doc.overrides = o;
  }

  for (const key of Object.keys(input)) {
    if (!FIELDS.includes(key)) c.add(pointer(key), 'unknown property');
  }

  return c.issues.length > 0 ? { ok: false, issues: c.issues } : { ok: true, document: doc };
}
