# Konfiqo Design System

Multi-brand, cross-platform design system: DTCG design tokens → CSS variables (web) and
TypeScript theme objects (React Native), with React and React Native component libraries.

- Architecture and rules: [`ARCHITECTURE.md`](ARCHITECTURE.md)
- Phases and status: [`IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md)

## Requirements

Node.js 24 (`.nvmrc`) and pnpm 12 (`packageManager`, e.g. via `corepack enable`).

## Commands

| Command                                      | Does                                                                       |
| -------------------------------------------- | -------------------------------------------------------------------------- |
| `pnpm install`                               | Install the workspace                                                      |
| `pnpm validate`                              | Everything CI runs: format check, boundaries, typecheck, lint, test, build |
| `pnpm build` / `typecheck` / `lint` / `test` | One Turborepo task across all packages                                     |
| `pnpm check:workspace`                       | Package boundary and manifest rules (ARCHITECTURE.md §4)                   |
| `pnpm format`                                | Prettier write                                                             |
| `pnpm changeset`                             | Record a change to a publishable package                                   |

Run a task for one package and its dependencies:
`pnpm turbo run test --filter=@konfiqo/foundations...`

## Releasing

Five packages are published to npm as one version: `@konfiqo/tokens`, `@konfiqo/theme`,
`@konfiqo/foundations`, `@konfiqo/icons-react` and `@konfiqo/react` (a changesets `fixed`
group). Everything else is private.

1. Every change to a published package comes with a changeset (`pnpm changeset`).
2. To release, run `pnpm version-packages` on a branch. It bumps the five versions and
   writes the changelogs; open a PR with the result and merge it.
3. Push a tag `vX.Y.Z` (the new version) on that commit on `main`.
4. [`publish-npm.yml`](.github/workflows/publish-npm.yml) runs in the `npm-publish`
   environment. It refuses prerelease tags, tags off `main` and a tag that differs from the
   packages' version, runs `pnpm validate`, then
   [`publish.ts`](tooling/scripts/src/release/publish.ts) packs each package with `pnpm pack`
   (pinning internal `workspace:` dependencies to the exact version) and publishes the tarball
   with npm trusted publishing and provenance. A version already on npm is skipped, so a failed
   run can be re-run.

No npm token is stored: the workflow's GitHub OIDC token is exchanged for a short-lived publish
credential, which needs a trusted publisher on each package's npmjs settings.

### Bootstrapping a new package name

npm cannot attach a trusted publisher to a name that does not exist yet, so the first version of
a new package name is published by hand by a maintainer:

1. Logged in to npm (`npm login`), build and pack the package: `pnpm pack` in its folder.
2. `npm publish <tarball>.tgz --access public` (never `npm publish` from the source folder:
   npm does not rewrite `workspace:` dependencies).
3. On npmjs, add a trusted publisher to the package: GitHub Actions, repository
   `Konfiqo/design-system`, workflow `publish-npm.yml`, environment `npm-publish`.
4. Push the release tag. The workflow skips the versions that already exist and publishes the
   rest.

`@konfiqo/react` already exists on npm: its older 0.x versions are a different, deprecated
package. Do not bootstrap it; re-point its trusted publisher to this repository, workflow and
environment instead.
