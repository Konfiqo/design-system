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

The real gates are repository settings, not the workflow: a GitHub tag ruleset that restricts who
can create `v*` tags, and rules on the `npm-publish` environment (deployment tags limited to `v*`,
optionally required reviewers). The on-`main` check in the workflow is not a security boundary.

### Bootstrapping a new package name

npm cannot attach a trusted publisher to a name that does not exist yet. A maintainer therefore
creates a new name by hand with a placeholder prerelease, never with the real version: a
hand-published release has no provenance, and the workflow would skip it as already published.
For a new package `<pkg>` in `packages/<folder>`:

1. Build it and its dependencies: `pnpm turbo run build --filter=@konfiqo/<pkg>...`.
2. In `packages/<folder>`, set a placeholder version and pack it:
   `npm pkg set version=0.0.0-bootstrap.0`, then `pnpm pack` (never `npm publish` from the
   source folder: npm does not rewrite `workspace:` dependencies).
3. Check the build is in the tarball: `tar tzf <tarball>.tgz | grep dist/` must list files.
4. Logged in to npm (`npm login`):
   `npm publish <tarball>.tgz --access public --tag bootstrap --provenance=false` (the packed
   manifest keeps `publishConfig.provenance: true`, which fails outside CI). Until the release,
   `latest` may point at the placeholder (npm sets it on a first publish); the release moves it.
5. Restore the manifest: `git checkout -- package.json`, and delete the tarball.
6. On npmjs, add a trusted publisher to the package: GitHub Actions, repository
   `Konfiqo/design-system`, workflow `publish-npm.yml`, environment `npm-publish`.
7. Push the real release tag. The workflow publishes the real version with provenance.

The placeholder can be deprecated afterwards:
`npm deprecate @konfiqo/<pkg>@0.0.0-bootstrap.0 "bootstrap placeholder, do not use"`.

`@konfiqo/react` already exists on npm: its older 0.x versions are a different, deprecated
package. Do not bootstrap it; re-point its trusted publisher to this repository, workflow and
environment instead.
