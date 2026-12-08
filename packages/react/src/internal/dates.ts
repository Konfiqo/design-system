import type { Locale } from './messages.js';

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * A date-only ISO string (`YYYY-MM-DD`) as local midnight, or null when it is malformed or not a
 * real calendar day (`2026-02-30`). Built from parts: `new Date('2026-03-08')` would be UTC
 * midnight, which is the previous day west of Greenwich.
 */
export function parseIsoDate(s: string): Date | null {
  const match = ISO_DATE.exec(s);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day); // setFullYear keeps years below 100 as written
  date.setHours(0, 0, 0, 0);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day)
    return null;
  return date;
}

const pad = (n: number, width: number) => String(n).padStart(width, '0');

/** The local calendar day of `d` as `YYYY-MM-DD` (never via toISOString, which is UTC). */
export function formatIsoDate(d: Date): string {
  return `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`;
}

/** `dd.MM.yyyy` for tr, `MM/dd/yyyy` for en; empty for an invalid date. */
export function formatDisplay(s: string, locale: Locale): string {
  const match = parseIsoDate(s) ? ISO_DATE.exec(s) : null;
  if (!match) return '';
  const [, year, month, day] = match;
  return locale === 'tr'
    ? `${day ?? ''}.${month ?? ''}.${year ?? ''}`
    : `${month ?? ''}/${day ?? ''}/${year ?? ''}`;
}

/** A date range of ISO dates; either end may be open. */
export interface DateRange {
  from: string | null;
  to: string | null;
}

/** The range after clicking `iso`: start anew after a full range, swap when the end precedes the start. */
export function nextRange(current: DateRange, iso: string): DateRange {
  const from = current.from && parseIsoDate(current.from) ? current.from : null;
  const to = current.to && parseIsoDate(current.to) ? current.to : null;
  if (from === null || to !== null) return { from: iso, to: null };
  return iso < from ? { from: iso, to: from } : { from, to: iso };
}
