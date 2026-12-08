import { describe, expect, it } from 'vitest';
import { checkWorkspace } from './check.ts';
import type { PackagePolicy } from './policy.ts';
import type { PackageJson, WorkspacePackage } from './workspace.ts';

const library = (name: string, extra: Partial<PackageJson> = {}): WorkspacePackage => ({
  manifestPath: `packages/${name}/package.json`,
  manifest: {
    name: `@konfiqo/${name}`,
    type: 'module',
    description: 'd',
    license: 'UNLICENSED',
    sideEffects: false,
    files: ['dist'],
    exports: { '.': { types: './dist/index.d.ts', default: './dist/index.js' } },
    publishConfig: { access: 'public' },
    scripts: { build: 'x', typecheck: 'x', lint: 'x', test: 'x', clean: 'x' },
    ...extra,
  },
});

const policy: Record<string, PackagePolicy> = {
  '@konfiqo/tokens': { kind: 'library', runtime: [] },
  '@konfiqo/foundations': { kind: 'library', runtime: ['@konfiqo/tokens'] },
  '@konfiqo/react': { kind: 'library', runtime: ['@konfiqo/foundations'] },
  '@konfiqo/react-native': { kind: 'library', runtime: ['@konfiqo/foundations'] },
};

describe('checkWorkspace', () => {
  it('accepts a workspace that follows the policy', () => {
    const pkgs = [
      library('tokens'),
      library('foundations', { dependencies: { '@konfiqo/tokens': 'workspace:^' } }),
    ];
    expect(checkWorkspace(pkgs, policy)).toEqual([]);
  });

  it('rejects a dependency that crosses a platform boundary, naming the file', () => {
    const pkgs = [library('react', { dependencies: { '@konfiqo/react-native': 'workspace:^' } })];
    expect(checkWorkspace(pkgs, policy)).toContainEqual({
      file: 'packages/react/package.json',
      message:
        'dependencies: @konfiqo/react may not depend on @konfiqo/react-native (boundary rule, see ARCHITECTURE.md §4)',
    });
  });

  it('rejects internal dependencies that bypass the workspace protocol', () => {
    const pkgs = [library('foundations', { dependencies: { '@konfiqo/tokens': '^1.0.0' } })];
    expect(checkWorkspace(pkgs, policy).map((p) => p.message)).toContain(
      'dependencies: internal dependency @konfiqo/tokens must use the workspace: protocol (got "^1.0.0")',
    );
  });

  it('detects circular package dependencies', () => {
    const loose: Record<string, PackagePolicy> = {
      '@konfiqo/tokens': { kind: 'library', runtime: ['@konfiqo/foundations'] },
      '@konfiqo/foundations': { kind: 'library', runtime: ['@konfiqo/tokens'] },
    };
    const pkgs = [
      library('tokens', { dependencies: { '@konfiqo/foundations': 'workspace:^' } }),
      library('foundations', { dependencies: { '@konfiqo/tokens': 'workspace:^' } }),
    ];
    expect(checkWorkspace(pkgs, loose).map((p) => p.message)).toEqual([
      'circular package dependency: @konfiqo/foundations -> @konfiqo/tokens -> @konfiqo/foundations',
    ]);
  });

  it('rejects restricted access', () => {
    const messages = checkWorkspace(
      [library('tokens', { publishConfig: { access: 'restricted' } })],
      policy,
    ).map((p) => p.message);
    expect(messages).toContain(
      '"publishConfig.access" must be "public" (public npmjs; see ARCHITECTURE.md §9)',
    );
  });

  it('requires every package to be declared in the policy', () => {
    expect(checkWorkspace([library('mystery')], policy)[0]?.message).toMatch(/no entry in/);
  });

  it('requires libraries to expose typed exports and the standard scripts', () => {
    const messages = checkWorkspace(
      [library('tokens', { exports: undefined, scripts: { build: 'x' } })],
      policy,
    ).map((p) => p.message);
    expect(messages).toContain(
      '"exports" must define "." with a "types" condition (explicit public API)',
    );
    expect(messages).toContain('missing required script "test"');
  });
});
