import { describe, expect, it } from 'vitest';
import { findCycles } from './cycles.ts';

const graph = (edges: Record<string, string[]>): Map<string, string[]> =>
  new Map(Object.entries(edges));

describe('findCycles', () => {
  it('returns nothing for a DAG', () => {
    expect(findCycles(graph({ a: ['b', 'c'], b: ['c'], c: [] }))).toEqual([]);
  });

  it('reports a two-node cycle once, rotated to its smallest node', () => {
    expect(findCycles(graph({ b: ['a'], a: ['b'] }))).toEqual([['a', 'b']]);
  });

  it('reports a self-loop', () => {
    expect(findCycles(graph({ a: ['a'] }))).toEqual([['a']]);
  });

  it('reports distinct cycles deterministically', () => {
    const result = findCycles(graph({ a: ['b'], b: ['c', 'a'], c: ['a'], d: ['e'], e: ['d'] }));
    expect(result).toEqual([
      ['a', 'b'],
      ['a', 'b', 'c'],
      ['d', 'e'],
    ]);
  });
});
