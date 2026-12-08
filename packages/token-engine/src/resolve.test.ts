import { describe, expect, it } from 'vitest';
import type { FlatToken, TokenType } from './model.js';
import { resolveAliases } from './resolve.js';

const white = { colorSpace: 'oklch', components: [1, 0, 0] };
const px = (value: number) => ({ value, unit: 'px' });
const map = (entries: [string, TokenType, unknown][]): Map<string, FlatToken> =>
  new Map(entries.map(([path, type, value]) => [path, { path, type, value, file: 'f.json' }]));

describe('resolveAliases', () => {
  it('dereferences alias chains', () => {
    const { resolved, issues } = resolveAliases(
      map([
        ['a', 'color', '{b}'],
        ['b', 'color', '{c}'],
        ['c', 'color', white],
      ]),
    );
    expect(issues).toEqual([]);
    expect(resolved.get('a')).toMatchObject({ value: white, aliasOf: 'b' });
    expect(resolved.get('c')?.aliasOf).toBeUndefined();
  });

  it('reports a missing target', () => {
    const { issues } = resolveAliases(map([['a', 'color', '{x.y}']]));
    expect(issues).toEqual([
      { file: 'f.json', path: 'a', message: 'references missing token "x.y"' },
    ]);
  });

  it('reports a cycle with the full chain', () => {
    const { issues, resolved } = resolveAliases(
      map([
        ['a', 'color', '{b}'],
        ['b', 'color', '{a}'],
      ]),
    );
    expect(issues).toEqual([
      { file: 'f.json', path: 'a', message: 'circular reference: a -> b -> a' },
    ]);
    expect(resolved.has('a')).toBe(false);
  });

  it('survives a long alias chain without overflowing the stack', () => {
    const entries: [string, TokenType, unknown][] = [['t0', 'number', 1]];
    for (let i = 1; i < 20000; i++)
      entries.push([`t${String(i)}`, 'number', `{t${String(i - 1)}}`]);
    const { issues, resolved } = resolveAliases(map(entries));
    expect(issues).toEqual([]);
    expect(resolved.get('t19999')?.value).toBe(1);
  });

  it('rejects an alias to a token of another $type', () => {
    const { issues } = resolveAliases(
      map([
        ['a', 'color', '{b}'],
        ['b', 'dimension', px(1)],
      ]),
    );
    expect(issues).toEqual([
      { file: 'f.json', path: 'a', message: 'references "b" of type dimension, expected color' },
    ]);
  });

  it('resolves aliases inside shadow layers', () => {
    const { resolved, issues } = resolveAliases(
      map([
        ['ink', 'color', white],
        ['one', 'dimension', px(1)],
        [
          's',
          'shadow',
          [{ color: '{ink}', offsetX: px(0), offsetY: '{one}', blur: px(3), spread: px(0) }],
        ],
      ]),
    );
    expect(issues).toEqual([]);
    expect(resolved.get('s')?.value).toEqual([
      { color: white, offsetX: px(0), offsetY: px(1), blur: px(3), spread: px(0) },
    ]);
  });
});
