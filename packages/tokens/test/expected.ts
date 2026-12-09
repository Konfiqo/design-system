import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export interface Correction {
  preset: string;
  mode: 'light' | 'dark';
  variable: string;
  legacy: string;
  corrected: string;
  /** `contrast` (M2: WCAG AA) or `identity-e` (visual identity E became the base). */
  reason: 'contrast' | 'identity-e';
}

const corrections = (
  JSON.parse(
    await readFile(join(import.meta.dirname, 'fixtures/contrast-corrections.json'), 'utf8'),
  ) as {
    corrections: Correction[];
  }
).corrections;

/**
 * The value a legacy variable must have now: the legacy value, unless the changes table
 * (contrast-corrections.json: contrast corrections and identity E) lists it. An unlisted change
 * fails (expected legacy), and so does a stale entry (expected corrected, got legacy) or an entry
 * whose legacy value is not the fixture's.
 */
export function expectedValue(
  preset: string,
  mode: 'light' | 'dark',
  variable: string,
  legacy: string,
): string {
  const entry = corrections.find(
    (c) => c.preset === preset && c.mode === mode && c.variable === variable,
  );
  if (entry === undefined) return legacy;
  if (entry.legacy !== legacy)
    return `contrast-corrections.json lists legacy ${entry.legacy}, fixture has ${legacy}`;
  return entry.corrected;
}

export { corrections };
