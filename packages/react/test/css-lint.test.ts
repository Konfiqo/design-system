import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cssModules, declaredVariables, lintCss, rel, tokenVariables } from './css-lint.js';

const tokens = tokenVariables();

describe('CSS lint', () => {
  it('flags color literals and unknown or foreign variables', () => {
    const css = `.a { color: #fff; background: rgb(0 0 0); border-color: white; padding: var(--ds-space-nope); margin: var(--gap); }`;
    expect(lintCss(css, tokens, new Set())).toEqual([
      'color literal in color: #fff',
      'color literal in background: rgb(0 0 0)',
      'color literal in border-color: white',
      'unknown token --ds-space-nope',
      'non-design-system variable --gap',
    ]);
  });

  it('accepts tokens, color-mix over tokens, private and declared variables', () => {
    const css = `.a { --_h: var(--ds-size-control-md); color: color-mix(in oklab, var(--ds-color-action-primary) 90%, var(--ds-color-text-default)); height: var(--_h); width: var(--ds-shell-x); }`;
    expect(lintCss(css, tokens, new Set(['--ds-shell-x']))).toEqual([]);
  });

  it('knows tokens that exist in light and dark for every preset', () => {
    expect(tokens.has('--ds-color-overlay-scrim')).toBe(true);
    expect(tokens.has('--ds-size-control-md')).toBe(true);
  });

  it('every component module uses only design-system tokens', () => {
    const files = cssModules();
    expect(files.length).toBeGreaterThan(0);
    const declared = new Set(files.flatMap((f) => declaredVariables(readFileSync(f, 'utf8'))));
    for (const f of files)
      expect(lintCss(readFileSync(f, 'utf8'), tokens, declared), rel(f)).toEqual([]);
  });
});
