import { describe, expect, it } from 'vitest';
import type { FlatToken, TokenType } from './model.js';
import { validateValue } from './values.js';

const token = (type: TokenType, value: unknown): FlatToken => ({
  path: 'x',
  type,
  value,
  file: 'f.json',
});
const ok = (type: TokenType, value: unknown): void => {
  expect(validateValue(token(type, value))).toEqual([]);
};
const bad = (type: TokenType, value: unknown, message: RegExp): void => {
  const issues = validateValue(token(type, value));
  expect(issues).toHaveLength(1);
  expect(issues[0]?.message).toMatch(message);
  expect(issues[0]?.path).toBe('x');
};

const black = { colorSpace: 'srgb', components: [0, 0, 0], alpha: 0.5 };
const px = (value: number) => ({ value, unit: 'px' });

describe('validateValue', () => {
  it('accepts and rejects colors', () => {
    ok('color', { colorSpace: 'oklch', components: [0.5, 0.1, 260] });
    ok('color', { colorSpace: 'srgb', components: [0, 0.5, 1], hex: '#0080ff' });
    bad('color', { colorSpace: 'hsl', components: [0, 0, 0] }, /colorSpace/);
  });

  it('rejects a 4-component color', () => {
    bad('color', { colorSpace: 'oklch', components: [1, 0, 0, 1] }, /components/);
  });

  it('rejects alpha outside [0, 1] and malformed hex', () => {
    bad('color', { colorSpace: 'srgb', components: [0, 0, 0], alpha: 2 }, /alpha/);
    bad('color', { colorSpace: 'srgb', components: [0, 0, 0], hex: '#FFF' }, /hex/);
  });

  it('accepts and rejects dimensions and durations', () => {
    ok('dimension', { value: 0.625, unit: 'rem' });
    ok('dimension', px(-2));
    bad('dimension', { value: 1, unit: 'em' }, /unit/);
    ok('duration', { value: 120, unit: 'ms' });
    bad('duration', { value: '120', unit: 'ms' }, /value/);
  });

  it('accepts and rejects cubic béziers', () => {
    ok('cubicBezier', [0.2, 0, 0, 1]);
    bad('cubicBezier', [1.2, 0, 0, 1], /cubicBezier/);
    bad('cubicBezier', [0.2, 0, 0], /cubicBezier/);
  });

  it('accepts and rejects font families, weights and numbers', () => {
    ok('fontFamily', 'Inter');
    ok('fontFamily', ['Inter', 'sans-serif']);
    bad('fontFamily', [], /fontFamily/);
    ok('fontWeight', 600);
    bad('fontWeight', 1200, /fontWeight/);
    ok('number', 0.5);
    bad('number', '0.5', /number/);
  });

  it('accepts single and layered shadows, rejects empty or malformed ones', () => {
    const layer = { color: black, offsetX: px(0), offsetY: px(1), blur: px(3), spread: px(0) };
    ok('shadow', layer);
    ok('shadow', [layer, { ...layer, inset: true }]);
    bad('shadow', [], /shadow/);
    bad('shadow', { ...layer, blur: 3 }, /blur/);
  });

  it('accepts an alias anywhere a value is expected', () => {
    ok('color', '{color.neutral.0}');
    ok('shadow', {
      color: '{color.black}',
      offsetX: px(0),
      offsetY: '{space.1}',
      blur: px(3),
      spread: px(0),
    });
  });
});
