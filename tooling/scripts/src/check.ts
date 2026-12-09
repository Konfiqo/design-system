import { dirname } from 'node:path';
import { findCycles } from './cycles.ts';
import { CONFIG_PACKAGES, POLICY, REQUIRED_LIBRARY_SCRIPTS, type PackagePolicy } from './policy.ts';
import type { PackageJson, WorkspacePackage } from './workspace.ts';

export interface Problem {
  readonly file: string;
  readonly message: string;
}

const SCOPE = '@konfiqo/';
const REPOSITORY_URL = 'git+https://github.com/Konfiqo/design-system.git';

export function checkWorkspace(
  packages: readonly WorkspacePackage[],
  policy: Readonly<Record<string, PackagePolicy>> = POLICY,
): Problem[] {
  const problems: Problem[] = [];
  const names = new Set<string>();
  const graph = new Map<string, string[]>();
  const privateNames = new Set(
    packages.filter((pkg) => pkg.manifest.private === true).map((pkg) => pkg.manifest.name ?? ''),
  );

  for (const { manifestPath: file, manifest } of packages) {
    const report = (message: string): void => {
      problems.push({ file, message });
    };
    const name = manifest.name;
    if (!name?.startsWith(SCOPE)) {
      report(`package name must start with "${SCOPE}" (got ${JSON.stringify(name)})`);
      continue;
    }
    if (names.has(name)) report(`duplicate package name ${name}`);
    names.add(name);

    const rules = policy[name];
    if (rules === undefined) {
      report(
        `${name} has no entry in tooling/scripts/src/policy.ts; every package needs declared boundaries`,
      );
      continue;
    }

    checkManifestShape(manifest, rules, file, report);
    graph.set(name, checkDependencies(name, manifest, rules, privateNames, report));
  }

  for (const cycle of findCycles(graph)) {
    problems.push({
      file: 'pnpm-workspace.yaml',
      message: `circular package dependency: ${[...cycle, cycle[0]].join(' -> ')}`,
    });
  }
  return problems;
}

function checkManifestShape(
  manifest: PackageJson,
  rules: PackagePolicy,
  file: string,
  report: (message: string) => void,
): void {
  if (rules.kind !== 'library') {
    if (manifest.private !== true) report(`${rules.kind} packages must be "private": true`);
    return;
  }
  if (manifest.type !== 'module') report('libraries must declare "type": "module"');
  if (!manifest.description) report('libraries must have a description');
  if (manifest.sideEffects === undefined) {
    report('libraries must declare "sideEffects" so bundlers can tree-shake them');
  }
  if (!manifest.files?.includes('dist')) report('"files" must include "dist"');
  const root = (manifest.exports as Record<string, unknown> | undefined)?.['.'];
  if (typeof root !== 'object' || root === null || !('types' in root)) {
    report('"exports" must define "." with a "types" condition (explicit public API)');
  }
  for (const script of REQUIRED_LIBRARY_SCRIPTS) {
    if (!manifest.scripts?.[script]) report(`missing required script "${script}"`);
  }
  if (manifest.private !== true) checkPublishMetadata(manifest, file, report);
}

/** Metadata npmjs needs (and provenance verifies) on every package that is published. */
function checkPublishMetadata(
  manifest: PackageJson,
  file: string,
  report: (message: string) => void,
): void {
  if (manifest.license !== 'MIT') report('publishable packages must be "license": "MIT"');
  if (manifest.publishConfig?.['access'] !== 'public') {
    report('"publishConfig.access" must be "public" (public npmjs; see ARCHITECTURE.md §9)');
  }
  if (manifest.publishConfig?.['provenance'] !== true) {
    report('"publishConfig.provenance" must be true');
  }
  if (!manifest.homepage) report('publishable packages must declare "homepage"');
  if (!manifest.bugs?.url) report('publishable packages must declare "bugs"');
  if (manifest.repository === undefined) {
    report('publishable packages must declare "repository"');
    return;
  }
  const url = manifest.repository.url;
  if (url !== REPOSITORY_URL) {
    report(
      `"repository.url" must be ${JSON.stringify(REPOSITORY_URL)} (got ${JSON.stringify(url)})`,
    );
  }
  const folder = dirname(file).split('\\').join('/');
  if (manifest.repository.directory !== folder) {
    report(
      `"repository.directory" must be ${JSON.stringify(folder)} (got ${JSON.stringify(manifest.repository.directory)})`,
    );
  }
}

/** Validates internal dependencies and returns this package's internal edges. */
function checkDependencies(
  name: string,
  manifest: PackageJson,
  rules: PackagePolicy,
  privateNames: ReadonlySet<string>,
  report: (message: string) => void,
): string[] {
  const edges = new Set<string>();
  const runtimeAllowed = new Set(rules.runtime);
  const devAllowed = new Set<string>([
    ...rules.runtime,
    ...(rules.devOnly ?? []),
    ...CONFIG_PACKAGES,
  ]);

  const sections = [
    ['dependencies', manifest.dependencies, runtimeAllowed],
    ['peerDependencies', manifest.peerDependencies, runtimeAllowed],
    ['devDependencies', manifest.devDependencies, devAllowed],
  ] as const;

  for (const [section, deps, allowed] of sections) {
    for (const [dep, range] of Object.entries(deps ?? {})) {
      if (!dep.startsWith(SCOPE)) continue;
      if (dep === name) {
        report(`${section}: package depends on itself`);
        continue;
      }
      edges.add(dep);
      if (!range.startsWith('workspace:')) {
        report(
          `${section}: internal dependency ${dep} must use the workspace: protocol (got "${range}")`,
        );
      }
      if (manifest.private !== true && section !== 'devDependencies' && range !== 'workspace:*') {
        report(
          `${section}: published package must depend on ${dep} as "workspace:*" (got "${range}")`,
        );
      }
      if (manifest.private !== true && section !== 'devDependencies' && privateNames.has(dep)) {
        report(`${section}: public package may not depend on private package ${dep}`);
      }
      if (!allowed.has(dep)) {
        report(
          `${section}: ${name} may not depend on ${dep} (boundary rule, see ARCHITECTURE.md §4)`,
        );
      }
    }
  }
  return [...edges].sort();
}
