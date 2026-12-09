import { describe, expect, it } from 'vitest';
import { checkWorkspace } from './check.ts';
import type { PackagePolicy } from './policy.ts';
import type { PackageJson, WorkspacePackage } from './workspace.ts';

type Overrides = { -readonly [K in keyof PackageJson]?: PackageJson[K] | undefined };

const library = (name: string, extra: Overrides = {}): WorkspacePackage => ({
  manifestPath: `packages/${name}/package.json`,
  manifest: {
    name: `@konfiqo/${name}`,
    type: 'module',
    description: 'd',
    license: 'MIT',
    sideEffects: false,
    files: ['dist'],
    exports: { '.': { types: './dist/index.d.ts', default: './dist/index.js' } },
    repository: {
      type: 'git',
      url: 'git+https://github.com/Konfiqo/design-system.git',
      directory: `packages/${name}`,
    },
    homepage: `https://github.com/Konfiqo/design-system/tree/main/packages/${name}#readme`,
    bugs: { url: 'https://github.com/Konfiqo/design-system/issues' },
    publishConfig: { access: 'public', provenance: true },
    scripts: { build: 'x', typecheck: 'x', lint: 'x', test: 'x', clean: 'x' },
    ...extra,
  } as PackageJson,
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
      library('foundations', { dependencies: { '@konfiqo/tokens': 'workspace:*' } }),
    ];
    expect(checkWorkspace(pkgs, policy)).toEqual([]);
  });

  it('rejects a dependency that crosses a platform boundary, naming the file', () => {
    const pkgs = [library('react', { dependencies: { '@konfiqo/react-native': 'workspace:*' } })];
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
      library('tokens', { dependencies: { '@konfiqo/foundations': 'workspace:*' } }),
      library('foundations', { dependencies: { '@konfiqo/tokens': 'workspace:*' } }),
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

  it('requires repository, homepage, bugs and provenance on publishable packages', () => {
    const messages = checkWorkspace(
      [
        library('tokens', {
          repository: undefined,
          homepage: undefined,
          bugs: undefined,
          publishConfig: { access: 'public' },
        }),
      ],
      policy,
    ).map((p) => p.message);
    expect(messages).toContain('publishable packages must declare "repository"');
    expect(messages).toContain('publishable packages must declare "homepage"');
    expect(messages).toContain('publishable packages must declare "bugs"');
    expect(messages).toContain('"publishConfig.provenance" must be true');
  });

  it('requires repository.directory to equal the package folder', () => {
    const messages = checkWorkspace(
      [
        library('tokens', {
          repository: { type: 'git', url: 'git+https://x.git', directory: 'packages/other' },
        }),
      ],
      policy,
    ).map((p) => p.message);
    expect(messages).toContain(
      '"repository.directory" must be "packages/tokens" (got "packages/other")',
    );
  });

  it('requires the canonical repository url on publishable packages', () => {
    const problems = checkWorkspace(
      [
        library('tokens', {
          repository: {
            type: 'git',
            url: 'git+https://github.com/Other/repo.git',
            directory: 'packages/tokens',
          },
        }),
      ],
      policy,
    );
    expect(problems.map((p) => p.message)).toContain(
      '"repository.url" must be "git+https://github.com/Konfiqo/design-system.git" (got "git+https://github.com/Other/repo.git")',
    );
  });

  it('requires workspace:* for runtime @konfiqo dependencies of publishable packages', () => {
    const pkgs = [
      library('foundations', { dependencies: { '@konfiqo/tokens': 'workspace:^' } }),
      library('react', { peerDependencies: { '@konfiqo/foundations': 'workspace:~' } }),
    ];
    const messages = checkWorkspace(pkgs, policy).map((p) => p.message);
    expect(messages).toContain(
      'dependencies: published package must depend on @konfiqo/tokens as "workspace:*" (got "workspace:^")',
    );
    expect(messages).toContain(
      'peerDependencies: published package must depend on @konfiqo/foundations as "workspace:*" (got "workspace:~")',
    );
  });

  it('requires the MIT license on publishable packages', () => {
    expect(
      checkWorkspace([library('tokens', { license: 'GPL-3.0' })], policy).map((p) => p.message),
    ).toContain('publishable packages must be "license": "MIT"');
  });

  it('exempts private libraries from the publish metadata rules', () => {
    const pkgs = [
      library('tokens', {
        private: true,
        license: undefined,
        repository: undefined,
        homepage: undefined,
        bugs: undefined,
        publishConfig: undefined,
      }),
    ];
    expect(checkWorkspace(pkgs, policy)).toEqual([]);
  });

  it('rejects a public package that depends on a private one at runtime', () => {
    const pkgs = [
      library('tokens', { private: true }),
      library('foundations', { dependencies: { '@konfiqo/tokens': 'workspace:*' } }),
    ];
    expect(checkWorkspace(pkgs, policy).map((p) => p.message)).toContain(
      'dependencies: public package may not depend on private package @konfiqo/tokens',
    );
  });

  it('allows a public package to devDepend on a private one', () => {
    const pkgs = [
      library('tokens', { private: true }),
      library('foundations', { devDependencies: { '@konfiqo/tokens': 'workspace:^' } }),
    ];
    const loose: Record<string, PackagePolicy> = {
      ...policy,
      '@konfiqo/foundations': { kind: 'library', runtime: [], devOnly: ['@konfiqo/tokens'] },
    };
    expect(checkWorkspace(pkgs, loose)).toEqual([]);
  });
});
