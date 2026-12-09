import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { PackageJson } from '../workspace.ts';
import { PUBLIC_PACKAGES, publish, type RunResult, type Runner } from './publish.ts';

interface Call {
  readonly command: string;
  readonly args: readonly string[];
  readonly cwd: string | undefined;
}

const E404 = 'npm error code E404\nnpm error 404 Not Found - GET https://registry.npmjs.org/x';

let root: string;

function writeRepo(versions: Partial<Record<string, string>> = {}): void {
  for (const folder of PUBLIC_PACKAGES) {
    const dir = join(root, 'packages', folder);
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({ name: `@konfiqo/${folder}`, version: versions[folder] ?? '1.2.3' }),
    );
  }
}

/**
 * A fake npm registry and pnpm: `published` holds name@version pairs, npm publish
 * adds to it, and `fail` makes one command fail.
 */
function fakeRunner(
  options: {
    published?: Set<string>;
    view?: (spec: string) => RunResult | undefined;
    failPublish?: string;
  } = {},
): { run: Runner; calls: Call[]; published: Set<string> } {
  const published = options.published ?? new Set<string>();
  const calls: Call[] = [];
  const run: Runner = (command, args, opts) => {
    calls.push({ command, args, cwd: opts?.cwd });
    if (command === 'npm' && args[0] === 'view') {
      const spec = args[1] ?? '';
      const override = options.view?.(spec);
      if (override !== undefined) return Promise.resolve(override);
      if (published.has(spec)) return Promise.resolve({ code: 0, stdout: '1.2.3\n', stderr: '' });
      return Promise.resolve({ code: 1, stdout: '', stderr: E404 });
    }
    if (command === 'npm' && args[0] === 'publish') {
      const tarball = args[1] ?? '';
      if (options.failPublish !== undefined && tarball.includes(options.failPublish)) {
        return Promise.resolve({ code: 1, stdout: '', stderr: 'npm error code E500' });
      }
      const match = /\/konfiqo-([^/]+)-(\d+\.\d+\.\d+)\.tgz$/.exec(tarball);
      if (match !== null && !args.includes('--dry-run')) {
        published.add(`@konfiqo/${match[1] ?? ''}@${match[2] ?? ''}`);
      }
      return Promise.resolve({ code: 0, stdout: '', stderr: '' });
    }
    return Promise.resolve({ code: 0, stdout: '', stderr: '' });
  };
  return { run, calls, published };
}

const publishCalls = (calls: readonly Call[]): Call[] =>
  calls.filter((call) => call.command === 'npm' && call.args[0] === 'publish');

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'konfiqo-publish-'));
});

afterEach(() => {
  rmSync(root, { recursive: true, force: true });
});

describe('publish', () => {
  it('lists every public package after the @konfiqo packages it depends on at runtime', () => {
    const repo = resolve(import.meta.dirname, '../../../..');
    let edges = 0;
    for (const [index, folder] of PUBLIC_PACKAGES.entries()) {
      const manifest = JSON.parse(
        readFileSync(join(repo, 'packages', folder, 'package.json'), 'utf8'),
      ) as PackageJson;
      const runtime = Object.keys({ ...manifest.dependencies, ...manifest.peerDependencies });
      for (const name of runtime.filter((dep) => dep.startsWith('@konfiqo/'))) {
        const position = PUBLIC_PACKAGES.indexOf(
          name.slice('@konfiqo/'.length) as (typeof PUBLIC_PACKAGES)[number],
        );
        expect(position, `${folder} depends on ${name}`).toBeGreaterThanOrEqual(0);
        expect(position, `${folder} depends on ${name}`).toBeLessThan(index);
        edges += 1;
      }
    }
    expect(edges).toBeGreaterThan(0);
  });

  it('checks, packs and publishes each package in dependency order', async () => {
    writeRepo();
    const { run, calls } = fakeRunner();

    await publish({ version: '1.2.3', run, root, log: () => undefined });

    const sequence = calls.map((call) => `${call.command} ${call.args[0] ?? ''}`);
    expect(sequence).toEqual(
      PUBLIC_PACKAGES.flatMap(() => ['npm view', 'pnpm pack', 'npm publish']),
    );
    expect(calls.filter((call) => call.command === 'npm' && call.args[0] === 'view')).toEqual(
      PUBLIC_PACKAGES.map((folder) => ({
        command: 'npm',
        args: ['view', `@konfiqo/${folder}@1.2.3`, 'version'],
        cwd: undefined,
      })),
    );
    for (const [index, folder] of PUBLIC_PACKAGES.entries()) {
      const pack = calls[index * 3 + 1];
      expect(pack?.cwd).toBe(join(root, 'packages', folder));
      const destination = pack?.args[pack.args.indexOf('--pack-destination') + 1] ?? '';
      expect(pack?.args.slice(0, 2)).toEqual(['pack', '--pack-destination']);
      const publishCall = calls[index * 3 + 2];
      expect(publishCall?.args).toEqual([
        'publish',
        join(destination, `konfiqo-${folder}-1.2.3.tgz`),
        '--provenance',
        '--access',
        'public',
      ]);
    }
  });

  it('passes --dry-run through to npm publish', async () => {
    writeRepo();
    const { run, calls } = fakeRunner();

    await publish({ version: '1.2.3', dryRun: true, run, root, log: () => undefined });

    const publishes = publishCalls(calls);
    expect(publishes).toHaveLength(PUBLIC_PACKAGES.length);
    for (const call of publishes) expect(call.args.at(-1)).toBe('--dry-run');
  });

  it('refuses a version mismatch before running anything', async () => {
    writeRepo({ foundations: '1.2.2' });
    const { run, calls } = fakeRunner();

    await expect(publish({ version: '1.2.3', run, root, log: () => undefined })).rejects.toThrow(
      /@konfiqo\/foundations is 1\.2\.2, not 1\.2\.3/,
    );
    expect(calls).toEqual([]);
  });

  it('skips a version that is already published', async () => {
    writeRepo();
    const { run, calls } = fakeRunner({ published: new Set(['@konfiqo/theme@1.2.3']) });
    const lines: string[] = [];

    await publish({ version: '1.2.3', run, root, log: (line) => lines.push(line) });

    const published = publishCalls(calls).map((call) => call.args[1] ?? '');
    expect(published.some((tarball) => tarball.includes('konfiqo-theme-'))).toBe(false);
    expect(published).toHaveLength(PUBLIC_PACKAGES.length - 1);
    expect(lines).toContain('@konfiqo/theme@1.2.3 is already published; skipped');
  });

  it('publishes when npm view succeeds with no output (package exists, version does not)', async () => {
    writeRepo();
    const { run, calls } = fakeRunner({
      view: (spec) =>
        spec === '@konfiqo/react@1.2.3' ? { code: 0, stdout: '', stderr: '' } : undefined,
    });

    await publish({ version: '1.2.3', run, root, log: () => undefined });

    expect(publishCalls(calls)).toHaveLength(PUBLIC_PACKAGES.length);
  });

  it('stops when npm view fails for any reason other than not found', async () => {
    writeRepo();
    const { run, calls } = fakeRunner({
      view: (spec) =>
        spec === '@konfiqo/theme@1.2.3'
          ? { code: 1, stdout: '', stderr: 'npm error code ECONNRESET\nnpm error network aborted' }
          : undefined,
    });

    await expect(publish({ version: '1.2.3', run, root, log: () => undefined })).rejects.toThrow(
      /could not check the registry for @konfiqo\/theme@1\.2\.3/,
    );
    const published = publishCalls(calls).map((call) => call.args[1] ?? '');
    expect(published).toHaveLength(1);
    expect(published[0]).toContain('konfiqo-tokens-1.2.3.tgz');
  });

  it('stops at a failed publish, and a re-run skips what was published', async () => {
    writeRepo();
    const first = fakeRunner({ failPublish: 'konfiqo-foundations-' });

    await expect(
      publish({ version: '1.2.3', run: first.run, root, log: () => undefined }),
    ).rejects.toThrow(/npm publish failed for @konfiqo\/foundations@1\.2\.3/);
    expect(publishCalls(first.calls)).toHaveLength(3);
    expect([...first.published].sort()).toEqual(['@konfiqo/theme@1.2.3', '@konfiqo/tokens@1.2.3']);

    const second = fakeRunner({ published: first.published });
    await publish({ version: '1.2.3', run: second.run, root, log: () => undefined });

    const republished = publishCalls(second.calls).map((call) => call.args[1] ?? '');
    expect(republished).toHaveLength(3);
    expect(republished.some((tarball) => /konfiqo-(tokens|theme)-/.test(tarball))).toBe(false);
    expect(second.published.size).toBe(PUBLIC_PACKAGES.length);
  });

  it('stops when pnpm pack fails', async () => {
    writeRepo();
    const base = fakeRunner();
    const run: Runner = (command, args, opts) =>
      command === 'pnpm'
        ? Promise.resolve({ code: 1, stdout: '', stderr: 'ERR_PNPM_x' })
        : base.run(command, args, opts);

    await expect(publish({ version: '1.2.3', run, root, log: () => undefined })).rejects.toThrow(
      /pnpm pack failed for @konfiqo\/tokens@1\.2\.3/,
    );
    expect(publishCalls(base.calls)).toEqual([]);
  });
});

describe('publish.ts as a script', () => {
  const script = join(import.meta.dirname, 'publish.ts');
  const node = (...args: string[]) =>
    spawnSync(process.execPath, ['--disable-warning=ExperimentalWarning', script, ...args], {
      encoding: 'utf8',
    });

  it('runs when started directly, refusing a version the packages are not at', () => {
    // Never reaches the registry: the version check comes first.
    const result = node('99.99.99', '--dry-run');
    expect(result.status).toBe(1);
    expect(result.stderr).toContain('refusing to publish 99.99.99');
  });

  it('rejects a missing or non-X.Y.Z version', () => {
    expect(node().status).toBe(2);
    expect(node('v1.0.0').status).toBe(2);
  });
});
