import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rel, srcDir, walk } from './css-lint.js';

const CLIENT =
  /\buse(?:State|Effect|Ref|Context|Id|Reducer|LayoutEffect|SyncExternalStore)\b|radix-ui|createContext/;

describe("'use client' boundaries", () => {
  it('every module that uses hooks, context or Radix starts with the directive', () => {
    const files = walk(srcDir, (f) => /\.tsx?$/.test(f) && !/\.(test|stories)\.tsx?$/.test(f));
    const missing = files.filter((f) => {
      const src = readFileSync(f, 'utf8');
      return CLIENT.test(src) && !src.startsWith("'use client';");
    });
    expect(missing.map(rel)).toEqual([]);
  });
});
