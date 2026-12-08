import { describe, expect, it } from 'vitest';
import { checkContrast, CONTRAST_PAIRS, newContrastFailures } from './contrast.js';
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
      ratio: 19.79,
      required: 4.5,
      pass: true,
    });
  });

  it('reports the failures the legacy default already has (grandfathered, not fixed here)', () => {
    expect(failing(checkContrast(presetTokens('default')))).toEqual([
      'light color.text.muted on color.surface.muted: 4.34',
      'dark color.action.on-destructive on color.action.destructive: 2.77',
      'dark sidebar.on-primary on sidebar.primary: 3.98',
    ]);
  });

  it('records every preset so a regression shows', () => {
    const report = Object.fromEntries(
      PRESET_IDS.map((id) => [id, failing(checkContrast(presetTokens(id)))]),
    );
    expect(report).toMatchSnapshot();
  });

  it('flags an override that makes muted text unreadable', () => {
    const theme = resolveTheme({ ...doc, overrides: { light: { 'color.text.muted': '#bbbbbb' } } });
    expect(failing(checkContrast(theme)).filter((f) => f.startsWith('light'))).toEqual([
      'light color.text.muted on color.surface.canvas: 1.92',
      'light color.text.muted on color.surface.muted: 1.76',
    ]);
  });
});

describe('newContrastFailures', () => {
  it('ignores failures that were already there and reports new ones', () => {
    const before = checkContrast(presetTokens('default'));
    const after = checkContrast(
      resolveTheme({ ...doc, overrides: { light: { 'color.text.muted': '#bbbbbb' } } }),
    );
    expect(
      newContrastFailures(before, after).map((r) => `${r.mode} ${r.text} on ${r.surface}`),
    ).toEqual(['light color.text.muted on color.surface.canvas']);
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
