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
