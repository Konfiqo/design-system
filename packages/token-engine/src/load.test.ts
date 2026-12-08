import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { TokenError } from './errors.js';
import { loadTokenFile } from './load.js';

const fixture = (name: string): string => join(import.meta.dirname, '../test-fixtures/load', name);

describe('loadTokenFile', () => {
  it('flattens nested groups into dot paths', async () => {
    const tokens = await loadTokenFile(fixture('nested.tokens.json'));
    expect(tokens).toEqual([
      {
        path: 'color.neutral.0',
        type: 'color',
        value: { colorSpace: 'oklch', components: [1, 0, 0] },
        file: fixture('nested.tokens.json'),
        description: 'white',
      },
    ]);
  });

  it('inherits $type from the nearest group and lets a token override it', async () => {
    const tokens = await loadTokenFile(fixture('inherit.tokens.json'));
    expect(tokens.map((t) => [t.path, t.type])).toEqual([
      ['space.1', 'dimension'],
      ['space.inner.opacity', 'number'],
    ]);
  });

  it('ignores $description / $extensions keys as tokens', async () => {
    const tokens = await loadTokenFile(fixture('inherit.tokens.json'));
    expect(tokens.some((t) => t.path.includes('$'))).toBe(false);
  });

  it('reports JSON syntax errors with the file path', async () => {
    const file = fixture('broken.tokens.json');
    const error = await loadTokenFile(file).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TokenError);
    const issue = (error as TokenError).issues[0];
    expect(issue?.file).toBe(file);
    expect(issue?.path).toBe('');
    expect(issue?.message).toMatch(/^invalid JSON/);
  });

  it('rejects a token without a resolvable $type', async () => {
    const error = await loadTokenFile(fixture('untyped.tokens.json')).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(TokenError);
    expect((error as TokenError).issues).toEqual([
      { file: fixture('untyped.tokens.json'), path: 'misc.thing', message: 'missing $type' },
    ]);
  });

  it('formats issues as file: path: message in the error message', async () => {
    const error = await loadTokenFile(fixture('untyped.tokens.json')).catch((e: unknown) => e);
    expect((error as Error).message).toBe(
      `${fixture('untyped.tokens.json')}: misc.thing: missing $type`,
    );
  });
});
