import type { NeutralName } from '../color/ramp.js';
import type { MonoFont, SansFont } from './fonts.js';

export const RADIUS_OPTIONS = ['none', 'sm', 'md', 'lg', 'full'] as const;
export type RadiusOption = (typeof RADIUS_OPTIONS)[number];

export const DENSITIES = ['compact', 'comfortable'] as const;
export type Density = (typeof DENSITIES)[number];

export const MOTION_LEVELS = ['none', 'subtle', 'standard'] as const;
export type MotionLevel = (typeof MOTION_LEVELS)[number];

export const OVERRIDE_SECTIONS = ['shared', 'light', 'dark'] as const;
export type OverrideSection = (typeof OVERRIDE_SECTIONS)[number];

/**
 * What a tenant saves. Every input except `preset` is optional: an absent input keeps the
 * preset's value. Values are stored as canonical CSS strings.
 */
export interface ThemeDocument {
  schemaVersion: 1;
  name: string;
  preset: string;
  brand?: { primary?: string; neutral?: NeutralName; accent?: string };
  typography?: { fontFamily?: SansFont; fontFamilyMono?: MonoFont };
  shape?: { radius?: RadiusOption };
  density?: Density;
  motion?: { level?: MotionLevel };
  /** Allowlisted token path → CSS value; `shared` for mode-independent tokens. */
  overrides?: Partial<Record<OverrideSection, Record<string, string>>>;
}

/** A validation problem at a JSON Pointer (RFC 6901) into the input. */
export interface DocumentIssue {
  path: string;
  message: string;
}
