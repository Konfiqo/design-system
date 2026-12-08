import { describe, expect, it } from 'vitest';
import { presetTokens } from '../data.js';
import { parseColor, type ColorValue } from '../value/parse.js';
import { composite, contrastRatio, relativeLuminance } from './contrast.js';
import { inGamut, toOklch, toSrgb } from './convert.js';
import { NEUTRAL_NAMES, neutralRamp, RAMP_STEPS, generateRamp } from './ramp.js';

const c = (text: string): ColorValue => {
  const color = parseColor(text);
  if (!color) throw new Error(text);
  return color;
};

describe('conversion', () => {
  it('round-trips sRGB through OKLCH', () => {
    for (const hex of ['#000000', '#ffffff', '#4f46e5', '#dc2626', '#16a34a']) {
      const back = toSrgb({ colorSpace: 'oklch', components: toOklch(c(hex)).components });
      const original = toSrgb(c(hex));
      for (const k of ['r', 'g', 'b'] as const) expect(back[k]).toBeCloseTo(original[k], 3);
    }
  });

  it('knows white in OKLCH', () => {
    const { components } = toOklch(c('#ffffff'));
    expect(components[0]).toBeCloseTo(1, 3);
    expect(components[1]).toBeCloseTo(0, 3);
  });

  it('detects out-of-gamut colors', () => {
    expect(inGamut(c('oklch(0.7 0.37 145)'))).toBe(false);
    expect(inGamut(c('oklch(0.7 0.1 145)'))).toBe(true);
  });
});

describe('contrast', () => {
  it('matches WCAG reference ratios', () => {
    expect(contrastRatio(c('#000000'), c('#ffffff'))).toBeCloseTo(21, 2);
    expect(contrastRatio(c('#777777'), c('#ffffff'))).toBeCloseTo(4.48, 2);
    expect(relativeLuminance(c('#ffffff'))).toBeCloseTo(1, 6);
  });

  it('composites translucent text over the surface before measuring', () => {
    const translucent = c('oklch(1 0 0 / 60%)');
    expect(composite(translucent, c('#000000')).r).toBeCloseTo(0.6, 3);
    expect(contrastRatio(translucent, c('#000000'))).toBeCloseTo(7.37, 1);
    expect(contrastRatio(c('#ffffff'), c('#000000'))).toBeCloseTo(21, 2);
  });
});

describe('ramps', () => {
  it('keeps every step of a gamut-edge brand color in sRGB, lightest to darkest', () => {
    const ramp = generateRamp(c('oklch(0.7 0.37 145)'));
    const lightness = RAMP_STEPS.map((step) => ramp[step].components[0]);
    expect(lightness).toEqual([...lightness].sort((a, b) => b - a));
    for (const step of RAMP_STEPS) {
      expect(inGamut(ramp[step]), step).toBe(true);
      expect(ramp[step].components.every(Number.isFinite), step).toBe(true);
    }
  });

  it('handles achromatic input', () => {
    const ramp = generateRamp(c('#808080'));
    for (const step of RAMP_STEPS) {
      expect(ramp[step].components[1]).toBe(0);
      expect(ramp[step].components.every(Number.isFinite)).toBe(true);
    }
  });

  it('keeps the input hue', () => {
    const ramp = generateRamp(c('oklch(0.55 0.2 260)'));
    expect(ramp['500'].components[2]).toBe(260);
  });

  it('neutral ramp equals the base neutral primitives exactly', () => {
    const shared = presetTokens('default').shared;
    const ramp = neutralRamp('neutral');
    for (const [step, color] of Object.entries(ramp)) {
      expect(color, step).toEqual(shared[`color.neutral.${step}`]?.value);
    }
  });

  it('tinted neutrals keep the neutral lightness and stay in gamut', () => {
    for (const name of NEUTRAL_NAMES) {
      const ramp = neutralRamp(name);
      const base = neutralRamp('neutral');
      for (const [step, color] of Object.entries(ramp)) {
        expect(color.components[0], `${name} ${step}`).toBe(base[step]?.components[0]);
        expect(inGamut(color), `${name} ${step}`).toBe(true);
      }
    }
  });
});
