import { describe, expect, it } from 'vitest';
import { formatCssValue } from './format.js';

const oklch = (l: number, c: number, h: number, alpha?: number) => ({
  colorSpace: 'oklch',
  components: [l, c, h],
  ...(alpha === undefined ? {} : { alpha }),
});
const rgba = (r: number, g: number, b: number, alpha: number) => ({
  colorSpace: 'srgb',
  components: [r, g, b],
  alpha,
});
const px = (value: number) => ({ value, unit: 'px' });

describe('formatCssValue', () => {
  it('formats oklch colors with and without alpha', () => {
    expect(formatCssValue('color', oklch(1, 0, 0))).toBe('oklch(1 0 0)');
    expect(formatCssValue('color', oklch(0.577, 0.245, 27.325))).toBe('oklch(0.577 0.245 27.325)');
    expect(formatCssValue('color', oklch(1, 0, 0, 0.1))).toBe('oklch(1 0 0 / 10%)');
    expect(formatCssValue('color', oklch(1, 0, 0, 0.15))).toBe('oklch(1 0 0 / 15%)');
  });

  it('formats srgb colors as hex, rgb or rgba', () => {
    expect(
      formatCssValue('color', {
        colorSpace: 'srgb',
        components: [0.0863, 0.6392, 0.2902],
        hex: '#16a34a',
      }),
    ).toBe('#16a34a');
    expect(formatCssValue('color', rgba(0, 0, 0, 0.08))).toBe('rgba(0, 0, 0, 0.08)');
    expect(formatCssValue('color', rgba(1, 1, 1, 0.06))).toBe('rgba(255, 255, 255, 0.06)');
    expect(formatCssValue('color', { colorSpace: 'srgb', components: [1, 0, 0] })).toBe(
      'rgb(255, 0, 0)',
    );
    expect(
      formatCssValue('color', {
        colorSpace: 'srgb',
        components: [1, 0, 0],
        hex: '#ff0000',
        alpha: 0.5,
      }),
    ).toBe('rgba(255, 0, 0, 0.5)');
  });

  it('formats dimensions, durations and cubic béziers', () => {
    expect(formatCssValue('dimension', px(0))).toBe('0');
    expect(formatCssValue('dimension', { value: 0.625, unit: 'rem' })).toBe('0.625rem');
    expect(formatCssValue('dimension', px(-2))).toBe('-2px');
    expect(formatCssValue('duration', { value: 120, unit: 'ms' })).toBe('120ms');
    expect(formatCssValue('duration', { value: 0, unit: 'ms' })).toBe('0ms');
    expect(formatCssValue('cubicBezier', [0.2, 0, 0, 1])).toBe('cubic-bezier(0.2, 0, 0, 1)');
  });

  it('formats font families, weights and numbers', () => {
    expect(formatCssValue('fontFamily', ['JetBrains Mono', 'ui-monospace'])).toBe(
      '"JetBrains Mono", ui-monospace',
    );
    expect(formatCssValue('fontFamily', 'Inter')).toBe('Inter');
    expect(formatCssValue('fontWeight', 600)).toBe('600');
    expect(formatCssValue('number', 0.5)).toBe('0.5');
  });

  it('formats shadows, omitting a zero spread', () => {
    const layer = (y: number, blur: number, a: number) => ({
      color: rgba(0, 0, 0, a),
      offsetX: px(0),
      offsetY: px(y),
      blur: px(blur),
      spread: px(0),
    });
    expect(formatCssValue('shadow', [layer(1, 3, 0.08), layer(1, 2, 0.04)])).toBe(
      '0 1px 3px rgba(0, 0, 0, 0.08), 0 1px 2px rgba(0, 0, 0, 0.04)',
    );
    expect(
      formatCssValue('shadow', [
        { color: rgba(1, 1, 1, 0.06), offsetX: px(0), offsetY: px(0), blur: px(0), spread: px(1) },
        layer(1, 3, 0.5),
      ]),
    ).toBe('0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 3px rgba(0, 0, 0, 0.5)');
    expect(formatCssValue('shadow', { ...layer(2, 4, 0.1), inset: true })).toBe(
      'inset 0 2px 4px rgba(0, 0, 0, 0.1)',
    );
  });
});
