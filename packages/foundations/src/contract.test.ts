import { describe, expect, expectTypeOf, it } from 'vitest';
import { CONTROL_SIZES, SPACE_STEPS, TONES, defineContract, type PropValues } from './index.js';

const base = {
  name: 'Button',
  description: 'An action.',
  example: '<Button>Save</Button>',
} as const;

describe('defineContract', () => {
  it('returns a frozen contract', () => {
    const c = defineContract({
      ...base,
      props: { size: { values: ['sm', 'md'], default: 'md', description: 'Height.' } },
    });
    expect(Object.isFrozen(c)).toBe(true);
    expect(Object.isFrozen(c.props)).toBe(true);
    expect(Object.isFrozen(c.props.size)).toBe(true);
  });

  it('rejects a default that is not one of the values', () => {
    expect(() =>
      defineContract({
        ...base,
        props: { variant: { values: ['primary', 'ghost'], default: 'huge', description: 'Look.' } },
      }),
    ).toThrow('Button.variant: default "huge" is not one of primary, ghost');
  });

  it('rejects names and parts that are not PascalCase', () => {
    expect(() => defineContract({ ...base, name: 'button', props: {} })).toThrow(
      'contract name "button" is not PascalCase',
    );
    expect(() => defineContract({ ...base, parts: ['table-row'], props: {} })).toThrow(
      'Button: part "table-row" is not PascalCase',
    );
  });

  it('rejects an empty example', () => {
    expect(() => defineContract({ ...base, example: ' ', props: {} })).toThrow(
      'Button: example is empty',
    );
  });

  it('derives the union of prop values', () => {
    const c = defineContract({
      ...base,
      props: { size: { values: ['sm', 'md'], default: 'md', description: 'Height.' } },
    });
    expectTypeOf<PropValues<typeof c, 'size'>>().toEqualTypeOf<'sm' | 'md'>();
    expect(c.props.size.values).toEqual(['sm', 'md']);
  });
});

describe('scales', () => {
  it('maps space steps to space tokens', () => {
    expect(SPACE_STEPS).toEqual({
      none: '0',
      xs: '1',
      sm: '2',
      md: '4',
      lg: '6',
      xl: '8',
      '2xl': '12',
    });
    expect(CONTROL_SIZES).toEqual(['sm', 'md', 'lg']);
    expect(TONES).toEqual(['neutral', 'brand', 'info', 'success', 'warning', 'danger']);
  });
});
