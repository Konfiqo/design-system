import { afterEach, describe, expect, it } from 'vitest';
import { formatDisplay, formatIsoDate, parseIsoDate } from './dates.js';

const must = (d: Date | null): Date => {
  if (d === null) throw new Error('expected a date');
  return d;
};

const ORIGINAL_TZ = process.env['TZ'];
afterEach(() => {
  process.env['TZ'] = ORIGINAL_TZ;
});

describe('ISO date helpers', () => {
  it.each(['America/Sao_Paulo', 'Pacific/Kiritimati', 'Europe/Istanbul', 'America/New_York'])(
    'round-trips the US DST day in %s',
    (tz) => {
      process.env['TZ'] = tz;
      for (const iso of [
        '2026-03-08',
        '2026-11-01',
        '2026-03-29',
        '2026-10-25',
        '2026-01-01',
        '2026-12-31',
      ]) {
        expect(formatIsoDate(must(parseIsoDate(iso)))).toBe(iso);
      }
    },
  );

  it.each([
    '2026-02-30',
    '2026-13-01',
    '2026-00-10',
    '2026-2-3',
    '26-02-03',
    '',
    '2026-02-03T00:00:00Z',
    'yarın',
  ])('rejects %j', (s) => {
    expect(parseIsoDate(s)).toBeNull();
  });

  it('accepts leap days only in leap years and keeps years below 100', () => {
    expect(parseIsoDate('2028-02-29')).not.toBeNull();
    expect(parseIsoDate('2026-02-29')).toBeNull();
    expect(formatIsoDate(must(parseIsoDate('0099-05-01')))).toBe('0099-05-01');
  });

  it('formats for display by locale', () => {
    expect(formatDisplay('2026-03-29', 'tr')).toBe('29.03.2026');
    expect(formatDisplay('2026-03-29', 'en')).toBe('03/29/2026');
    expect(formatDisplay('2026-02-30', 'tr')).toBe('');
  });
});
