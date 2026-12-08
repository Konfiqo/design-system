import { describe, expect, it } from 'vitest';
import { parseValue } from './parse.js';

const ok = (type: Parameters<typeof parseValue>[0], input: unknown): unknown => {
  const result = parseValue(type, input);
  if (!result.ok) throw new Error(`${String(input)}: ${result.message}`);
  return result.value;
};
const rejects = (type: Parameters<typeof parseValue>[0], input: unknown): boolean =>
  !parseValue(type, input).ok;

describe('parseValue: colors', () => {
  it.each([
    ['#ABC', { colorSpace: 'srgb', components: [0.6667, 0.7333, 0.8], hex: '#aabbcc' }],
    ['#aabbcc', { colorSpace: 'srgb', components: [0.6667, 0.7333, 0.8], hex: '#aabbcc' }],
    ['#aabbcc80', { colorSpace: 'srgb', components: [0.6667, 0.7333, 0.8], alpha: 0.502 }],
    ['#abcf', { colorSpace: 'srgb', components: [0.6667, 0.7333, 0.8], hex: '#aabbcc' }],
    ['rgb(1, 2, 3)', { colorSpace: 'srgb', components: [0.0039, 0.0078, 0.0118] }],
    ['rgba(0, 0, 0, 0.08)', { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.08 }],
    ['rgb(255 0 0 / 50%)', { colorSpace: 'srgb', components: [1, 0, 0], alpha: 0.5 }],
    ['hsl(0, 100%, 50%)', { colorSpace: 'srgb', components: [1, 0, 0] }],
    ['hsla(120 100% 25% / 0.5)', { colorSpace: 'srgb', components: [0, 0.5, 0], alpha: 0.5 }],
    ['oklch(0.205 0 0)', { colorSpace: 'oklch', components: [0.205, 0, 0] }],
    ['oklch(1 0 0 / 10%)', { colorSpace: 'oklch', components: [1, 0, 0], alpha: 0.1 }],
    ['oklch(62.7% 0.265 303.9deg)', { colorSpace: 'oklch', components: [0.627, 0.265, 303.9] }],
    ['transparent', { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0 }],
    [
      { colorSpace: 'oklch', components: [0.5, 0.1, 200] },
      { colorSpace: 'oklch', components: [0.5, 0.1, 200] },
    ],
  ])('%s', (input, expected) => {
    expect(ok('color', input)).toEqual(expected);
  });

  it.each([
    'red',
    'var(--x)',
    'url(x)',
    '#12',
    'rgb(1, 2)',
    'oklch(2 0 0)',
    'expression(alert(1))',
    '',
    7,
  ])('rejects %s', (input) => {
    expect(rejects('color', input)).toBe(true);
  });
});

describe('parseValue: other types', () => {
  it('dimensions', () => {
    expect(ok('dimension', '0.5rem')).toEqual({ value: 0.5, unit: 'rem' });
    expect(ok('dimension', '-2px')).toEqual({ value: -2, unit: 'px' });
    expect(ok('dimension', '0')).toEqual({ value: 0, unit: 'px' });
    expect(ok('dimension', 0)).toEqual({ value: 0, unit: 'px' });
    expect(rejects('dimension', '1em')).toBe(true);
    expect(rejects('dimension', 'calc(1px + 1px)')).toBe(true);
  });

  it('durations', () => {
    expect(ok('duration', '120ms')).toEqual({ value: 120, unit: 'ms' });
    expect(ok('duration', '0.2s')).toEqual({ value: 200, unit: 'ms' });
    expect(rejects('duration', '0')).toBe(true);
  });

  it('cubic béziers', () => {
    expect(ok('cubicBezier', 'cubic-bezier(0.2, 0, 0, 1)')).toEqual([0.2, 0, 0, 1]);
    expect(ok('cubicBezier', [0.4, 0, 0.2, 1])).toEqual([0.4, 0, 0.2, 1]);
    expect(rejects('cubicBezier', 'cubic-bezier(1.2, 0, 0, 1)')).toBe(true);
    expect(rejects('cubicBezier', 'ease-in')).toBe(true);
  });

  it('shadows', () => {
    expect(ok('shadow', '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)')).toEqual([
      {
        color: { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.08 },
        offsetX: { value: 0, unit: 'px' },
        offsetY: { value: 1, unit: 'px' },
        blur: { value: 3, unit: 'px' },
        spread: { value: 0, unit: 'px' },
      },
      {
        color: { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.04 },
        offsetX: { value: 0, unit: 'px' },
        offsetY: { value: 1, unit: 'px' },
        blur: { value: 2, unit: 'px' },
        spread: { value: 0, unit: 'px' },
      },
    ]);
    expect(ok('shadow', 'inset 0 0 0 1px #ffffff')).toEqual([
      {
        color: { colorSpace: 'srgb', components: [1, 1, 1], hex: '#ffffff' },
        offsetX: { value: 0, unit: 'px' },
        offsetY: { value: 0, unit: 'px' },
        blur: { value: 0, unit: 'px' },
        spread: { value: 1, unit: 'px' },
        inset: true,
      },
    ]);
    expect(rejects('shadow', '0 1px red')).toBe(true);
    expect(rejects('shadow', 'none; color: red')).toBe(true);
  });

  it('font families, weights and numbers', () => {
    expect(ok('fontFamily', 'Inter, "Open Sans", sans-serif')).toEqual([
      'Inter',
      'Open Sans',
      'sans-serif',
    ]);
    expect(rejects('fontFamily', 'Inter; color: red')).toBe(true);
    expect(rejects('fontFamily', 'A "quoted" font')).toBe(true);
    expect(ok('fontWeight', 600)).toBe(600);
    expect(rejects('fontWeight', 1200)).toBe(true);
    expect(ok('number', '1.5')).toBe(1.5);
    expect(rejects('number', 'NaN')).toBe(true);
  });
});
