import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { PRESET_IDS, presetTokens } from '../data.js';
import { MODES } from '../types.js';
import { formatValue } from './format.js';
import { cssVarName } from './names.js';
import { parseValue } from './parse.js';

type Json = Record<'shared' | 'light' | 'dark', Record<string, string>>;
const tokensJson = async (id: string): Promise<Json> =>
  JSON.parse(
    await readFile(fileURLToPath(import.meta.resolve(`@konfiqo/tokens/json/${id}.json`)), 'utf8'),
  ) as Json;

describe('formatValue and cssVarName match the token engine', () => {
  it.each(PRESET_IDS)(
    '%s: every token formats to the built CSS value under its variable',
    async (id) => {
      const json = await tokensJson(id);
      const tokens = presetTokens(id);
      for (const section of ['shared', ...MODES] as const) {
        for (const [path, token] of Object.entries(tokens[section])) {
          expect
            .soft(formatValue(token.type, token.value), path)
            .toBe(json[section][cssVarName(path)]);
        }
      }
    },
  );

  it.each(PRESET_IDS)('%s: parsing a formatted value formats back to the same string', (id) => {
    const tokens = presetTokens(id);
    for (const section of ['shared', ...MODES] as const) {
      for (const [path, token] of Object.entries(tokens[section])) {
        const css = formatValue(token.type, token.value);
        const parsed = parseValue(token.type, css);
        expect.soft(parsed.ok && formatValue(token.type, parsed.value), path).toBe(css);
      }
    }
  });
});
