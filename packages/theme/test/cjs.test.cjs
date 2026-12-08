// Plain CommonJS consumer, no bundler: the way the NestJS API loads the package.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const theme = require('../dist/cjs/index.js');

test('CJS build exposes the presets', () => {
  assert.equal(theme.PRESET_IDS.length, 10);
  assert.equal(theme.PRESET_IDS[0], 'default');
  assert.ok(theme.presetTokens('forest').light['color.action.primary']);
});
