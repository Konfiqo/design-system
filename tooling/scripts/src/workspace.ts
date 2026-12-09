import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';

export interface PackageJson {
  readonly name?: string;
  readonly version?: string;
  readonly private?: boolean;
  readonly description?: string;
  readonly license?: string;
  readonly type?: string;
  readonly repository?: {
    readonly type?: string;
    readonly url?: string;
    readonly directory?: string;
  };
  readonly homepage?: string;
  readonly bugs?: { readonly url?: string };
  readonly sideEffects?: boolean | readonly string[];
  readonly exports?: unknown;
  readonly files?: readonly string[];
  readonly scripts?: Readonly<Record<string, string>>;
  readonly dependencies?: Readonly<Record<string, string>>;
  readonly peerDependencies?: Readonly<Record<string, string>>;
  readonly devDependencies?: Readonly<Record<string, string>>;
  readonly publishConfig?: Readonly<Record<string, unknown>>;
}

export interface WorkspacePackage {
  /** Path of the package.json relative to the repository root, for error messages. */
  readonly manifestPath: string;
  readonly manifest: PackageJson;
}

/**
 * Reads the `packages:` globs from pnpm-workspace.yaml. Only the `dir/*` form is
 * supported; anything else is rejected rather than silently ignored.
 */
export function readWorkspaceGlobs(root: string): string[] {
  const text = readFileSync(join(root, 'pnpm-workspace.yaml'), 'utf8');
  const globs: string[] = [];
  let inPackages = false;
  for (const line of text.split('\n')) {
    if (/^packages:\s*$/.test(line)) {
      inPackages = true;
      continue;
    }
    if (inPackages) {
      const item = /^\s+-\s+['"]?([^'"#\s]+)['"]?\s*(#.*)?$/.exec(line);
      if (item?.[1] !== undefined) {
        globs.push(item[1]);
      } else if (/^\S/.test(line)) {
        inPackages = false;
      }
    }
  }
  for (const glob of globs) {
    if (!/^[\w.-]+\/\*$/.test(glob)) {
      throw new Error(
        `pnpm-workspace.yaml: unsupported glob "${glob}" (only "dir/*" is supported)`,
      );
    }
  }
  return globs;
}

export function loadWorkspace(root: string): WorkspacePackage[] {
  const packages: WorkspacePackage[] = [];
  for (const glob of readWorkspaceGlobs(root)) {
    const parent = join(root, glob.slice(0, -2));
    if (!existsSync(parent)) continue;
    for (const entry of readdirSync(parent, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const manifestFile = join(parent, entry.name, 'package.json');
      if (!existsSync(manifestFile)) continue;
      packages.push({
        manifestPath: relative(root, manifestFile),
        manifest: JSON.parse(readFileSync(manifestFile, 'utf8')) as PackageJson,
      });
    }
  }
  return packages.sort((a, b) => a.manifestPath.localeCompare(b.manifestPath));
}
