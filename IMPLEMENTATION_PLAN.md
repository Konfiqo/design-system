# Implementation plan

Phases run in order. A phase is complete only when its exit criteria are verified; a failed
critical validation stops progress. Architecture and rules: [`ARCHITECTURE.md`](ARCHITECTURE.md).

Status legend: ✅ done and verified · 🟡 in progress · ⬜ not started

---

## Phase 1 — Repository foundation ✅

- ✅ Git repository, pnpm workspace (`apps/*`, `packages/*`, `tooling/*`), Turborepo pipeline
- ✅ Strict shared TypeScript presets (`@konfiqo/typescript-config`)
- ✅ Shared ESLint flat configs: base, react, react-native (`@konfiqo/eslint-config`)
- ✅ Prettier, EditorConfig, `.nvmrc`, `.npmrc`
- ✅ Package boundaries for all eight libraries (manifest, tsconfig, ESLint, exports, scripts).
  Libraries intentionally export nothing yet; each README states which phase implements it.
- ✅ Boundary checker `pnpm check:workspace` with 10 unit tests (cycles, platform crossing,
  workspace protocol, manifest shape, undeclared packages)
- ✅ Changesets configured (independent, restricted)
- ✅ CI workflow: install, format, boundaries, typecheck/lint/test/build, determinism, changesets
- ✅ ARCHITECTURE.md, IMPLEMENTATION_PLAN.md

**Verified (2026-12-08, local):**

- `pnpm validate` with Turbo cache bypassed → 35/35 tasks successful, 10/10 tests passed.
- Injected a `react → react-native` dependency and a `tokens ↔ foundations` cycle: the checker
  reported both with file paths and exited 1.
- Two consecutive forced builds produced byte-identical `dist/` (36 files).

**Not yet verified:** CI on GitHub (no remote, no commit yet). `changeset status` needs a commit
on `main`.

---

## Phase 2 — Token architecture ⬜

1. JSON Schemas: DTCG token file (subset we accept, per `$type`), `brand.json`, runtime theme.
2. `brands/base/`: shared defaults (scales that brands rarely change: spacing, z-index, motion,
   opacity, breakpoints, icon sizes).
3. Brand A and Brand B: primitives (all categories in ARCHITECTURE §5.2), semantic light + dark,
   only the component tokens that semantics cannot express (button, input, card to start).
4. `brand.json` for both brands: id, name, logos, typography, themes, default theme, asset and
   token source references, overridable component paths.
5. Decide D11 (DTCG Resolver vs `brand.json` source lists).

**Exit criteria:** both brands × both themes validate against the schemas; every semantic token
exists in every theme (completeness checked by a test, not by eye).

## Phase 3 — Token engine ⬜

1. Loader with file + token-path error locations.
2. Validator: `$type`, reference existence, cycle detection with full chain, override legality.
3. Resolver: precedence model and theme inheritance (ARCHITECTURE §5.4).
4. Style Dictionary 5 integration: CSS variables (scoped selectors), TS objects, d.ts, JSON
   Schema for runtime themes.
5. CLI `konfiqo-tokens` and root scripts `tokens:validate`, `tokens:build [--brand] [--platform]`.
6. `@konfiqo/tokens` build runs the engine; outputs per brand × theme.
7. Tests: fixtures for each failure class, snapshot of generated outputs, determinism.

**Exit criteria:** `pnpm tokens:validate` and `pnpm tokens:build` work for all flag combinations;
broken fixtures fail with the right message; two builds are byte-identical.

## Phase 4 — Foundations ⬜

Typography, spacing, radius, elevation, motion, breakpoints, accessibility constants (minimum
touch target, contrast ratios, focus ring), shared design types, all derived from tokens and
split into platform-neutral definitions vs platform helpers.

**Exit criteria:** no hardcoded design values; types come from generated token declarations.

## Phase 5 — Web components ⬜

1. Decide D10 (bundler for CSS Modules) and record it.
2. `DesignSystemProvider`, hooks, `mode="system"`, no re-render on theme change (tested).
3. Icons (Lucide + custom SVG, tree-shakable, accessible labels).
4. Primitives → typography → actions → forms, then feedback, overlays, data display, navigation.
5. Every component: variants, sizes, states, keyboard and ARIA behaviour, RTL tests, axe test,
   Storybook story with token dependencies listed.

**Exit criteria per component:** tests and a11y checks pass; documented in Storybook.

## Phase 6 — Mobile components ⬜

Native provider and hooks, native icons (react-native-svg), components with the same design
contracts, React Native Testing Library tests, Expo mobile playground app.

## Phase 7 — Documentation and playground ⬜

Storybook complete; Next.js playground (brand/theme selectors, gallery, token explorer,
typography, palette, responsive preview, state controls); Expo playground brand/theme switching.

## Phase 8 — Production readiness ⬜

Accessibility audit, Playwright E2E and visual regression in a pinned container, build
verification, Changesets release dry run, release documentation, private registry setup (publish
only after explicit authorization).

---

## Next steps (start of Phase 2)

1. Create the GitHub repository and push `main`, then confirm CI is green (needs user decision:
   organisation, visibility).
2. Write `tooling/configs/schemas/` (or `packages/token-engine/schemas/`, decided with the
   loader) for token files and `brand.json`.
3. Author `brands/base`, then Brand A, then Brand B (Brand B deliberately differs in radius,
   typography and action color to prove overrides).
