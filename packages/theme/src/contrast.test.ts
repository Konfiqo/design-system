import { describe, expect, it } from 'vitest';
import { checkContrast, CONTRAST_PAIRS, newContrastFailures } from './contrast.js';
import { NEUTRAL_NAMES } from './color/ramp.js';
import { PRESET_IDS, presetTokens } from './data.js';
import { resolveTheme } from './resolve/resolve.js';

const doc = { schemaVersion: 1, name: 'Test', preset: 'default' } as const;
const failing = (results: ReturnType<typeof checkContrast>) =>
  results
    .filter((r) => !r.pass)
    .map((r) => `${r.mode} ${r.text} on ${r.surface}: ${String(r.ratio)}`);

describe('checkContrast', () => {
  it('checks every pair in both modes', () => {
    const results = checkContrast(presetTokens('default'));
    expect(results).toHaveLength(CONTRAST_PAIRS.length * 2);
    expect(results[0]).toEqual({
      mode: 'light',
      text: 'color.text.default',
      surface: 'color.surface.canvas',
      ratio: 15.13,
      required: 4.5,
      pass: true,
    });
  });

  it('every preset meets AA for every pair in both modes', () => {
    for (const id of PRESET_IDS) expect(failing(checkContrast(presetTokens(id))), id).toEqual([]);
  });

  it('every preset with any neutral and any brand primary meets AA', () => {
    const primaries = [
      'oklch(0.55 0.2 260)',
      'oklch(0.7 0.37 145)',
      '#fde047',
      '#808080',
      '#0f172a',
      '#f472b6',
      '#14b8a6',
    ];
    for (const preset of PRESET_IDS) {
      for (const neutral of [undefined, ...NEUTRAL_NAMES]) {
        for (const primary of [undefined, ...primaries]) {
          const brand = { ...(neutral ? { neutral } : {}), ...(primary ? { primary } : {}) };
          const theme = resolveTheme({ ...doc, preset, brand });
          expect(
            failing(checkContrast(theme)),
            `${preset} ${String(neutral)} ${String(primary)}`,
          ).toEqual([]);
        }
      }
    }
  });

  it('a mid-tone brand primary still gets readable button text (worst case near #777777)', () => {
    for (let v = 0x50; v <= 0xa0; v++) {
      const primary = `#${v.toString(16).repeat(3)}`;
      const theme = resolveTheme({ ...doc, brand: { primary } });
      expect(failing(checkContrast(theme)), primary).toEqual([]);
    }
  });

  it('flags an override that makes muted text unreadable', () => {
    const theme = resolveTheme({ ...doc, overrides: { light: { 'color.text.muted': '#bbbbbb' } } });
    expect(failing(checkContrast(theme)).filter((f) => f.startsWith('light'))).toEqual([
      'light color.text.muted on color.surface.canvas: 1.62',
      'light color.text.muted on color.surface.muted: 1.7',
      'light color.text.muted on color.surface.card: 1.92',
      'light color.text.muted on color.surface.glass-strong: 1.88',
      'light color.text.muted on color.ambient.1: 1.36',
      'light color.text.muted on color.ambient.2: 1.56',
    ]);
  });
});

describe('newContrastFailures', () => {
  it('ignores failures that were already there and reports new ones', () => {
    // A stored (e.g. converted legacy) theme that already fails on muted text.
    const before = checkContrast(
      resolveTheme({ ...doc, overrides: { light: { 'color.text.muted': '#8a8a8a' } } }),
    );
    const after = checkContrast(
      resolveTheme({ ...doc, overrides: { light: { 'color.text.muted': '#bbbbbb' } } }),
    );
    const mutedPairs = [
      'light color.text.muted on color.surface.canvas',
      'light color.text.muted on color.surface.muted',
      'light color.text.muted on color.surface.card',
      'light color.text.muted on color.surface.glass-strong',
      'light color.text.muted on color.ambient.1',
      'light color.text.muted on color.ambient.2',
    ];
    expect(failing(before).map((f) => f.replace(/: [\d.]+$/, ''))).toEqual(mutedPairs);
    expect(newContrastFailures(before, after)).toEqual([]);
    const fresh = checkContrast(presetTokens('default'));
    expect(
      newContrastFailures(fresh, after).map((r) => `${r.mode} ${r.text} on ${r.surface}`),
    ).toEqual(mutedPairs);
  });

  it('choosing a preset never introduces failures against that preset', () => {
    for (const id of PRESET_IDS) {
      const baseline = checkContrast(presetTokens(id));
      expect(
        newContrastFailures(baseline, checkContrast(resolveTheme({ ...doc, preset: id }))),
      ).toEqual([]);
    }
  });
});
