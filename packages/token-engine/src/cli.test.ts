import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { main } from './cli.js';

const fixtures = join(import.meta.dirname, '../test-fixtures');

function capture(): {
  io: { out: (s: string) => void; err: (s: string) => void };
  out: string[];
  err: string[];
} {
  const out: string[] = [];
  const err: string[] = [];
  return { io: { out: (s) => out.push(s), err: (s) => err.push(s) }, out, err };
}

describe('konfiqo-tokens CLI', () => {
  it('validate exits 1 and prints file: path: message for a broken fixture', async () => {
    const { io, err } = capture();
    const code = await main(
      ['validate', '--config', join(fixtures, 'build/invalid.config.json')],
      io,
    );
    expect(code).toBe(1);
    expect(err.join('')).toContain(
      `${join(fixtures, 'theme/light.tokens.json')}: color.surface.canvas: missing in dark`,
    );
  });

  it('validate exits 0 for a valid configuration', async () => {
    const { io, out } = capture();
    expect(
      await main(['validate', '--config', join(fixtures, 'build/tokens.config.json')], io),
    ).toBe(0);
    expect(out.join('')).toMatch(/valid/);
  });

  it('build writes files and lists them', async () => {
    const { io, out } = capture();
    const dir = await mkdtemp(join(tmpdir(), 'konfiqo-cli-'));
    const code = await main(
      [
        'build',
        '--config',
        join(fixtures, 'build/tokens.config.json'),
        '--out',
        dir,
        '--platform',
        'json',
        '--preset',
        'ink',
      ],
      io,
    );
    expect(code).toBe(0);
    expect(out.join('')).toContain('json/ink.json');
  });

  it('rejects unknown commands and platforms with usage', async () => {
    const { io, err } = capture();
    expect(await main(['explode'], io)).toBe(2);
    expect(await main(['build', '--config', 'x', '--out', 'y', '--platform', 'native'], io)).toBe(
      2,
    );
    expect(err.join('')).toMatch(/usage/i);
  });
});
