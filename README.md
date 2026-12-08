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
