import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  cssModules,
  declaredVariables,
  lintCss,
  mediaBlocks,
  rel,
  tokenVariables,
} from './css-lint.js';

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

  it('every glass surface falls back to opaque for reduced transparency and forced colors', () => {
    const glass = cssModules().filter((f) =>
      /backdrop-filter: blur|--ds-color-surface-glass|--ds-sidebar-background/.test(
        readFileSync(f, 'utf8'),
      ),
    );
    expect(glass.map(rel).sort()).toEqual([
      'components/dialog/modal.module.css',
      'components/dropdown-menu/dropdown-menu.module.css',
      'components/popover/popover.module.css',
      'components/select/select.module.css',
      'components/sidebar/sidebar.module.css',
      'components/tooltip/tooltip.module.css',
      'components/top-bar/top-bar.module.css',
    ]);
    for (const f of glass) {
      const css = readFileSync(f, 'utf8');
      // Reduced transparency: an opaque surface token, never a glass one, and no blur.
      const reduced = mediaBlocks(css, 'prefers-reduced-transparency: reduce');
      expect(
        reduced.some(
          (b) =>
            /background-color: var\(--ds-color-surface-(card|popover|canvas)\)/.test(b) &&
            b.includes('backdrop-filter: none'),
        ),
        `${rel(f)}: reduced transparency sets an opaque surface`,
      ).toBe(true);
      for (const b of reduced) expect(b, rel(f)).not.toMatch(/surface-glass|sidebar-background/);
      // Forced colors: system colours, fully opaque, no blur.
      const forced = mediaBlocks(css, 'forced-colors: active');
      expect(
        forced.some(
          (b) =>
            b.includes('background-color: Canvas') &&
            b.includes('color: CanvasText') &&
            b.includes('border-color: ButtonBorder') &&
            b.includes('backdrop-filter: none'),
        ),
        `${rel(f)}: forced colors sets Canvas, CanvasText and ButtonBorder`,
      ).toBe(true);
    }
  });

  it('a private shadow variable never holds none (it is composed into box-shadow lists)', () => {
    const offenders = cssModules().filter((f) =>
      /--_shadow:\s*none\b/.test(readFileSync(f, 'utf8')),
    );
    expect(offenders.map(rel)).toEqual([]);
  });

  it('finds media blocks with nested rules', () => {
    const css = `.a { @media (forced-colors: active) { .b & { color: CanvasText; } } } @media (x) { .c {} }`;
    expect(mediaBlocks(css, 'forced-colors')).toEqual([' .b & { color: CanvasText; } ']);
  });

  it('focus is a solid ring (accent, or the theme fallback) with the soft halo outside it', () => {
    const offenders: string[] = [];
    for (const f of cssModules()) {
      const css = readFileSync(f, 'utf8');
      for (const m of css.matchAll(/outline:\s*([^;]+);/g)) {
        const value = m[1] ?? '';
        if (/^(none|0)$/.test(value) || /Highlight|Canvas/.test(value)) continue;
        if (value !== 'var(--ds-focus-ring-width) solid var(--ds-color-focus-solid)')
          offenders.push(`${rel(f)}: outline: ${value}`);
      }
      if (/solid var\(--ds-color-focus-ring\)|solid var\(--ds-sidebar-ring\)/.test(css))
        offenders.push(`${rel(f)}: the translucent ring is drawn as the outline`);
    }
    expect(offenders).toEqual([]);
  });

  it('every component module uses only design-system tokens', () => {
    const files = cssModules();
    expect(files.length).toBeGreaterThan(0);
    const declared = new Set(files.flatMap((f) => declaredVariables(readFileSync(f, 'utf8'))));
    for (const f of files)
      expect(lintCss(readFileSync(f, 'utf8'), tokens, declared), rel(f)).toEqual([]);
  });
});
