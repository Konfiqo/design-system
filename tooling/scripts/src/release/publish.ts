/**
 * Publishes the public packages to npm at one version. Run by
 * .github/workflows/publish-npm.yml on a vX.Y.Z tag:
 *
 *   node --disable-warning=ExperimentalWarning tooling/scripts/src/release/publish.ts 1.2.3 [--dry-run]
 *
 * Each package is packed with pnpm (which rewrites `workspace:` specifiers to exact
 * versions) and the tarball is published with npm (trusted publishing, provenance).
 * A version already on the registry is skipped, so a failed run can be re-run.
 */
import { spawn } from 'node:child_process';
import { mkdtempSync, readFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PackageJson } from '../workspace.ts';

/** The published set, by folder under packages/, in dependency order. Released as one fixed version. */
export const PUBLIC_PACKAGES = ['tokens', 'theme', 'foundations', 'icons-react', 'react'] as const;

export interface RunResult {
  readonly code: number;
  readonly stdout: string;
  readonly stderr: string;
}

/** Runs a command to completion. Never throws for a non-zero exit; the caller decides. */
export type Runner = (
  command: string,
  args: readonly string[],
  options?: { readonly cwd?: string },
) => Promise<RunResult>;

export interface PublishOptions {
  readonly version: string;
  readonly dryRun?: boolean;
  readonly run?: Runner;
  /** Repository root. Defaults to this checkout. */
  readonly root?: string;
  readonly log?: (line: string) => void;
}

const REPO_ROOT = resolve(import.meta.dirname, '../../../..');

/** Spawns the command, echoing its output while capturing it. */
export const spawnRunner: Runner = (command, args, options) =>
  new Promise((resolvePromise, reject) => {
    const child = spawn(command, args, { cwd: options?.cwd, stdio: ['ignore', 'pipe', 'pipe'] });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk: Buffer) => {
      stdout += chunk.toString();
      process.stdout.write(chunk);
    });
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
      process.stderr.write(chunk);
    });
    child.on('error', reject);
    child.on('close', (code) => {
      resolvePromise({ code: code ?? 1, stdout, stderr });
    });
  });

/** `@konfiqo/react` + `1.2.3` → `konfiqo-react-1.2.3.tgz`, the name pnpm pack writes. */
function tarballName(name: string, version: string): string {
  return `${name.replace(/^@/, '').replace('/', '-')}-${version}.tgz`;
}

/** True when `name@version` is on the registry. Throws when the registry cannot be asked. */
async function isPublished(run: Runner, spec: string, version: string): Promise<boolean> {
  const result = await run('npm', ['view', spec, 'version']);
  if (result.code === 0) {
    // An existing package without this version prints nothing and exits 0.
    return result.stdout.trim().split('\n').at(-1)?.trim() === version;
  }
  if (/\bE404\b/.test(`${result.stdout}\n${result.stderr}`)) return false;
  throw new Error(
    `could not check the registry for ${spec}: ${result.stderr.trim() || result.stdout.trim()}`,
  );
}

export async function publish(options: PublishOptions): Promise<void> {
  const { version, dryRun = false, run = spawnRunner, root = REPO_ROOT } = options;
  const log = options.log ?? ((line: string) => process.stdout.write(`${line}\n`));

  const packages = PUBLIC_PACKAGES.map((folder) => {
    const dir = join(root, 'packages', folder);
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as PackageJson;
    if (manifest.name === undefined) throw new Error(`packages/${folder}/package.json has no name`);
    return { dir, name: manifest.name, version: manifest.version };
  });
  const mismatched = packages.filter((pkg) => pkg.version !== version);
  if (mismatched.length > 0) {
    throw new Error(
      `refusing to publish ${version}: ` +
        mismatched.map((pkg) => `${pkg.name} is ${pkg.version ?? 'unversioned'}`).join(', ') +
        `, not ${version}`,
    );
  }

  const destination = mkdtempSync(join(tmpdir(), 'konfiqo-publish-'));
  for (const pkg of packages) {
    const spec = `${pkg.name}@${version}`;
    if (await isPublished(run, spec, version)) {
      log(`${spec} is already published; skipped`);
      continue;
    }
    const pack = await run('pnpm', ['pack', '--pack-destination', destination], { cwd: pkg.dir });
    if (pack.code !== 0) throw new Error(`pnpm pack failed for ${spec}`);
    const args = [
      'publish',
      join(destination, tarballName(pkg.name, version)),
      '--provenance',
      '--access',
      'public',
    ];
    if (dryRun) args.push('--dry-run');
    const result = await run('npm', args);
    if (result.code !== 0) throw new Error(`npm publish failed for ${spec}`);
    log(`${spec} ${dryRun ? 'published (dry run)' : 'published'}`);
  }
}

/**
 * True when this file is the script Node was started with. Not `import.meta.main`:
 * Node 24.2 reports false for type-stripped .ts entry points, which would make the
 * CLI exit 0 without publishing anything.
 */
function isEntryPoint(): boolean {
  const entry = process.argv[1];
  if (entry === undefined) return false;
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const positional = args.filter((arg) => arg !== '--dry-run');
  const version = positional[0];
  if (positional.length !== 1 || version === undefined || !/^\d+\.\d+\.\d+$/.test(version)) {
    process.stderr.write('usage: publish.ts <X.Y.Z> [--dry-run]\n');
    process.exit(2);
  }
  try {
    await publish({ version, dryRun });
  } catch (error) {
    process.stderr.write(
      `publish failed: ${error instanceof Error ? error.message : String(error)}\n`,
    );
    process.exitCode = 1;
  }
}
