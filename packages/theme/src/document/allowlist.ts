import { BASE, COMPAT } from '../generated/data.js';
import type { OverrideSection } from './schema.js';

/*
 * Paths a theme document may override: exactly the tokens a legacy theme column maps to (the
 * compatibility map's targets), so every legacy value has a lossless home. Primitives and
 * everything else stay preset-controlled. Fonts are set through `typography` only.
 */
const targets = [...new Set(Object.values(COMPAT))].sort();

export const OVERRIDE_PATHS: Readonly<Record<OverrideSection, readonly string[]>> = {
  shared: targets.filter((path) => path in BASE.shared),
  light: targets.filter((path) => path in BASE.light),
  dark: targets.filter((path) => path in BASE.dark),
};

/** The token type an allowlisted path holds. */
export function overrideType(section: OverrideSection, path: string) {
  return BASE[section][path]?.type;
}
