// Plain CommonJS consumer, no bundler: the way the NestJS API loads the package.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const theme = require('../dist/cjs/index.js');

test('CJS build exposes the presets', () => {
  assert.equal(theme.PRESET_IDS.length, 10);
  assert.equal(theme.PRESET_IDS[0], 'default');
  assert.ok(theme.presetTokens('forest').light['color.action.primary']);
});

test('CJS and ESM produce the same CSS', async () => {
  const esm = await import('../dist/esm/index.js');
  const doc = { schemaVersion: 1, name: 'x', preset: 'forest', brand: { primary: '#0ea5e9' } };
  assert.equal(theme.toCss(theme.resolveTheme(doc)), esm.toCss(esm.resolveTheme(doc)));
});

test('CJS build converts legacy themes', () => {
  const palette = (primary) => ({
    background: 'oklch(1 0 0)',
    foreground: 'oklch(0.145 0 0)',
    card: 'oklch(1 0 0)',
    cardForeground: 'oklch(0.145 0 0)',
    primary,
    primaryForeground: 'oklch(0.985 0 0)',
    secondary: 'oklch(0.97 0 0)',
    secondaryForeground: 'oklch(0.205 0 0)',
    muted: 'oklch(0.97 0 0)',
    mutedForeground: 'oklch(0.556 0 0)',
    accent: 'oklch(0.97 0 0)',
    accentForeground: 'oklch(0.205 0 0)',
    destructive: 'oklch(0.577 0.245 27.325)',
    destructiveForeground: 'oklch(0.985 0 0)',
    border: 'oklch(0.922 0 0)',
    sidebar: 'oklch(0.985 0 0)',
    sidebarForeground: 'oklch(0.145 0 0)',
    sidebarPrimary: 'oklch(0.205 0 0)',
    sidebarAccent: 'oklch(0.97 0 0)',
  });
  const { document, notes } = theme.fromLegacyTheme(
    { lightColors: palette('#0ea5e9'), darkColors: palette('#0ea5e9') },
    'Legacy',
  );
  assert.equal(document.schemaVersion, 1);
  assert.ok(Array.isArray(notes));
  assert.equal(theme.validateThemeDocument(document).ok, true);
});
