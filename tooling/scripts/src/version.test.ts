import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PUBLIC_PACKAGES } from './release/publish.ts';
import type { PackageJson } from './workspace.ts';

/** Packed manifests that depend on other workspace packages at runtime. */
const PACKED = ['foundations', 'icons-react', 'react'] as const;

const root = resolve(import.meta.dirname, '../../..');
const scratch = mkdtempSync(join(tmpdir(), 'konfiqo-version-'));
const copy = join(scratch, 'repo');

const SKIPPED = new Set(['node_modules', '.git', '.turbo', '.worktrees', '.next', 'coverage']);

function readManifest(path: string): PackageJson {
  return JSON.parse(readFileSync(path, 'utf8')) as PackageJson;
}

describe('changeset version on a copy of the repo', () => {
  const packed = new Map<string, PackageJson>();
  let expected = '';

  beforeAll(() => {
    // Copy sources and built dist folders, never node_modules: pnpm resolves
    // workspace specifiers from the manifests, and the changeset CLI is the real one.
    cpSync(root, copy, {
      recursive: true,
      filter: (source) => !SKIPPED.has(source.split('/').pop() ?? ''),
    });
    for (const folder of PUBLIC_PACKAGES) {
      if (!existsSync(join(copy, 'packages', folder, 'dist'))) {
        throw new Error(
          `packages/${folder}/dist is missing: build the published set first ` +
            '(turbo runs this for `pnpm test`; otherwise `pnpm turbo run build`)',
        );
      }
    }
    // Independent of whatever changesets are pending in the source: replace them with one
    // synthetic changeset on a single member, so `changeset version` always has work to do
    // and the fixed group has to carry the bump to the other four.
    const changesets = join(copy, '.changeset');
    for (const file of readdirSync(changesets)) {
      if (file.endsWith('.md') && file !== 'README.md') rmSync(join(changesets, file));
    }
    writeFileSync(
      join(changesets, 'synthetic-version-test.md'),
      "---\n'@konfiqo/theme': patch\n---\n\nSynthetic changeset for the version test.\n",
    );
    execFileSync(join(root, 'node_modules/.bin/changeset'), ['version'], {
      cwd: copy,
      stdio: 'pipe',
    });
    expected = readManifest(join(copy, 'packages', 'theme', 'package.json')).version ?? '';
    for (const folder of PACKED) {
      const source = join(copy, 'packages', folder);
      // pnpm only packs workspace specifiers it finds installed; link the siblings.
      const manifest = readManifest(join(source, 'package.json'));
      const deps = { ...manifest.devDependencies, ...manifest.dependencies };
      for (const name of Object.keys(deps).filter((dep) => dep.startsWith('@konfiqo/'))) {
        const link = join(source, 'node_modules', name);
        mkdirSync(join(link, '..'), { recursive: true });
        // `changeset version` may already have installed some links; make them ours.
        rmSync(link, { recursive: true, force: true });
        symlinkSync(join(copy, 'packages', name.slice('@konfiqo/'.length)), link);
      }
      const out = join(scratch, 'out', folder);
      execFileSync('pnpm', ['pack', '--pack-destination', out], { cwd: source, stdio: 'pipe' });
      const tarball = readdirSync(out).find((file) => file.endsWith('.tgz'));
      if (tarball === undefined) throw new Error(`pnpm pack produced no tarball for ${folder}`);
      execFileSync('tar', ['-xzf', join(out, tarball), '-C', out]);
      packed.set(folder, readManifest(join(out, 'package', 'package.json')));
    }
  }, 180_000);

  afterAll(() => {
    rmSync(scratch, { recursive: true, force: true });
  });

  it('bumps the one changed member to a real version', () => {
    expect(expected).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it.each(PUBLIC_PACKAGES)('%s moves to the same version as the rest of the group', (folder) => {
    const manifest = readManifest(join(copy, 'packages', folder, 'package.json'));
    expect(manifest.version).toBe(expected);
  });

  it.each(PACKED)(
    'packed %s pins its @konfiqo dependencies to exactly the group version',
    (folder) => {
      const manifest = packed.get(folder);
      if (manifest === undefined) throw new Error(`${folder} was not packed`);
      const internal = Object.entries(manifest.dependencies ?? {}).filter(([name]) =>
        name.startsWith('@konfiqo/'),
      );
      expect(internal.length).toBeGreaterThan(0);
      for (const [, range] of internal) expect(range).toBe(expected);
    },
  );
});
