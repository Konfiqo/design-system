import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PackageJson } from './workspace.ts';

/** The published set. Every other package is private (see the workspace check). */
const PUBLIC_PACKAGES = ['tokens', 'theme', 'foundations', 'icons-react', 'react'] as const;

const root = resolve(import.meta.dirname, '../../..');
const scratch = mkdtempSync(join(tmpdir(), 'konfiqo-pack-'));

function packAndUnpack(folder: string): string {
  const source = join(root, 'packages', folder);
  if (!existsSync(join(source, 'dist'))) {
    throw new Error(
      `packages/${folder}/dist is missing: build the published set first ` +
        '(turbo runs this for `pnpm test`; otherwise `pnpm turbo run build`)',
    );
  }
  const out = join(scratch, folder);
  execFileSync('pnpm', ['pack', '--pack-destination', out], { cwd: source, stdio: 'pipe' });
  const tarball = readdirSync(out).find((file) => file.endsWith('.tgz'));
  if (tarball === undefined) throw new Error(`pnpm pack produced no tarball for ${folder}`);
  execFileSync('tar', ['-xzf', join(out, tarball), '-C', out]);
  return join(out, 'package');
}

describe('packed tarballs of the public packages', () => {
  const unpacked = new Map<string, string>();

  beforeAll(() => {
    for (const folder of PUBLIC_PACKAGES) unpacked.set(folder, packAndUnpack(folder));
  }, 120_000);

  afterAll(() => {
    rmSync(scratch, { recursive: true, force: true });
  });

  it.each(PUBLIC_PACKAGES)('%s ships a publishable package.json', (folder) => {
    const dir = unpacked.get(folder);
    if (dir === undefined) throw new Error(`${folder} was not packed`);
    const text = readFileSync(join(dir, 'package.json'), 'utf8');
    const manifest = JSON.parse(text) as PackageJson;

    expect(text).not.toContain('workspace:');
    expect(manifest.repository?.directory).toBe(`packages/${folder}`);
    expect(existsSync(join(dir, 'dist'))).toBe(true);
  });
});
