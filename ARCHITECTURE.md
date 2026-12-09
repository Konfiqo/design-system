# Architecture

Konfiqo Design System: the design tokens, theming and components behind every Konfiqo surface —
backoffice, module pages, custom-code widgets, and later Expo mobile apps.

This document is the source of truth for structure and rules. Anything enforced by tooling says
where it is enforced. Decisions are recorded in [§11](#11-decision-log); a change to a decision
updates its entry rather than adding prose elsewhere. The product design these rules serve is
the Platform UI 1.5 spec (private vault: `ui/specs/2026-12-08-platform-ui-1-5-design.md`).

---

## 1. Goals and non-goals

**Goals**

- One canonical token source (DTCG JSON) feeding web (CSS custom properties) and native
  (TypeScript objects), with generated TypeScript types.
- Tenant themes are runtime data: a small, validated theme document (preset + brand inputs +
  allowlisted overrides) resolved against the base tokens. Presets ship in `@konfiqo/tokens`.
- Light and dark for every theme; legacy public CSS variables keep working through a generated
  compatibility layer.
- Accessible components on web and native with shared design contracts, not shared code.
- Deterministic, independently buildable packages; the five public ones share one version and are published publicly on npmjs.
- A closed, documented component and token vocabulary that a generator can target later.

**Non-goals**

- No backend services in this repository.
- No mandatory CSS framework (Tailwind) and no runtime CSS-in-JS.
- No identical implementation across web and native.
- No build-time per-brand packages: Konfiqo brands are database rows, not repository files.

---

## 2. Repository layout

```
design-system/
├── apps/                    # leaves: nothing depends on an app
│   ├── docs/                #   Storybook (Phase 7)
│   ├── playground/          #   Next.js playground (Phase 7)
│   └── mobile-playground/   #   Expo playground (Phase 6–7)
├── packages/
│   ├── typescript-config/   # private: strict tsconfig presets
│   ├── eslint-config/       # private: ESLint flat configs
│   ├── token-engine/        # build tooling: parse → validate → resolve → Style Dictionary
│   ├── tokens/              # DTCG sources (src/) + generated artifacts (dist/)
│   ├── foundations/         # platform-neutral scales, motion, a11y constants, types
│   ├── assets/              # shared assets (icons sources, fonts metadata)
│   ├── react/               # web components
│   ├── react-native/        # native components
│   ├── icons-react/         # web icons
│   └── icons-react-native/  # native icons
├── tooling/
│   ├── scripts/             # @konfiqo/workspace-scripts (boundary checker)
│   ├── generators/          # code generators (component scaffolds, Phase 5)
│   └── configs/             # shared tool configs not owned by a package (Vitest, Playwright)
├── .changeset/
├── .github/workflows/ci.yml
├── ARCHITECTURE.md
└── IMPLEMENTATION_PLAN.md
```

### Deviations from the requested structure

| Deviation                                                                             | Reason                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No `brands/` directory.                                                               | Konfiqo brands are runtime theme documents stored per tenant; base tokens and presets live in `packages/tokens/src` (D6, D12).                                                                                                                  |
| `tooling/scripts` **is** a workspace package (`@konfiqo/workspace-scripts`, private). | It has its own dependencies and tests; as a package it is linted, type-checked and tested by the same Turborepo pipeline as everything else.                                                                                                    |
| `apps/*` hold only a README until their phase.                                        | Installing Storybook, Next.js and Expo before there is anything to render adds the heaviest dependencies to every install and CI run for no verification value. Each app is created, with a `package.json`, in the phase that gives it content. |

---

## 3. Toolchain

| Tool       | Version                     | Notes                                                                                                                    |
| ---------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Node.js    | 24 (`.nvmrc`, `engines`)    | Tooling scripts run as `.ts` through Node's built-in type stripping.                                                     |
| pnpm       | 12.6 (`packageManager`)     | Workspaces; public runtime deps `workspace:*`, others `workspace:^`.                                                     |
| Turborepo  | 2.11                        | Task graph and local cache (`turbo.json`).                                                                               |
| TypeScript | **6.0.x** (pinned `~6.0.3`) | TypeScript 7 exists, but `typescript-eslint` supports `<6.1`.                                                            |
| ESLint     | **9.39.x**                  | ESLint 10 exists, but `eslint-plugin-react` does not support it yet. pnpm prints a deprecation notice for 9.x; expected. |
| Prettier   | 3.10                        | Repository-wide formatting, checked in CI.                                                                               |
| Vitest     | 5.1                         | Unit tests for every package.                                                                                            |
| Changesets | 3.1                         | One fixed version for the five public packages.                                                                          |

Re-evaluate the two pins (TypeScript, ESLint) when their blockers ship support; the upgrade is
a config-only change in `packages/eslint-config` and the root/package manifests.

### TypeScript strictness

`packages/typescript-config/base.json` enables, beyond `strict`: `noUncheckedIndexedAccess`,
`exactOptionalPropertyTypes`, `noPropertyAccessFromIndexSignature`, `noImplicitOverride`,
`noImplicitReturns`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`.
ESLint adds `strictTypeChecked`, bans `any`, and bans default exports (public APIs are named
and tree-shakable).

---

## 4. Package boundaries

Allowed internal dependencies (runtime = `dependencies` / `peerDependencies`). The config
packages are always allowed as `devDependencies`.

| Package                              | May depend on (runtime)                                             | Notes                                                                       |
| ------------------------------------ | ------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `typescript-config`, `eslint-config` | —                                                                   | private leaves                                                              |
| `token-engine`                       | —                                                                   | build tooling, never shipped in a UI bundle                                 |
| `tokens`                             | —                                                                   | `token-engine` as **devDependency only** (it builds the artifacts)          |
| `assets`                             | —                                                                   |                                                                             |
| `foundations`                        | `tokens`                                                            |                                                                             |
| `theme`                              | —                                                                   | `tokens` as **devDependency only** (data embedded at build time); ESM + CJS |
| `icons-react`                        | `tokens`, `foundations`                                             | web only                                                                    |
| `icons-react-native`                 | `tokens`, `foundations`                                             | native only                                                                 |
| `react`                              | `tokens`, `foundations`, `assets`, `icons-react`                    | web only                                                                    |
| `react-native`                       | `tokens`, `foundations`, `assets`, `icons-react-native`             | native only                                                                 |
| `docs`, `playground` (apps)          | web packages + shared (`docs` also `theme`, for the preset toolbar) | leaves                                                                      |
| `mobile-playground` (app)            | native packages + shared                                            | leaves                                                                      |
| `workspace-scripts`                  | —                                                                   | private tooling                                                             |

```
token-engine ··(dev)··> tokens ··(dev)··> theme
                         tokens ──> foundations ──┬──> icons-react ──────> react
                                                 ├──> icons-react-native ──> react-native
                                  assets ────────┴──> react / react-native
```

Rules:

1. **Web and native never depend on each other.** Shared meaning lives in `tokens` and
   `foundations`.
2. **No cycles**, including through `devDependencies`.
3. **Apps are leaves.**
4. Internal dependencies use the `workspace:` protocol.
5. Every library (libraries may be `private`): `"type": "module"`, a description, `sideEffects`
   declared, typed `exports["."]`, `files: ["dist"]`, and the scripts `build`, `typecheck`,
   `lint`, `test`, `clean`. A publishable one also has the MIT license, `repository` (url and
   directory), `homepage`, `bugs`, `publishConfig` with `access: "public"` and
   `provenance: true`, and declares its runtime `@konfiqo/*` dependencies as `workspace:*`.

**Enforcement:** `pnpm check:workspace` runs
[`tooling/scripts/src/check.ts`](tooling/scripts/src/check.ts) against
[`policy.ts`](tooling/scripts/src/policy.ts), the executable form of this table. A package with
no policy entry fails the check. CI runs it on every push and pull request. Change this section
and `policy.ts` together.

---

## 5. Design tokens

### 5.1 Format

- **W3C DTCG** (2025.10) JSON is the only source of token values: `$value`, `$type`,
  `$description`, groups (group `$type` is inherited), and `{group.token}` whole-value aliases.
- Colors use the DTCG color object `{ colorSpace: "oklch" | "srgb", components, alpha?, hex? }`.
- Files use the `.tokens.json` extension. Engine-specific metadata, if ever needed, goes under
  `$extensions["com.konfiqo.ds"]`. Theme selection and identity are **not** token-file concerns.

### 5.2 Model

| Part                    | Contains                                                                                                                                                         | Example path                                  |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Primitive               | Raw scales: colors, typography, spacing, radius, border, opacity, z-index, motion, breakpoints, icon sizes                                                       | `color.neutral.950`, `space.4`                |
| Semantic                | Purpose-named tokens, identical names in light and dark: surface, text, action, border, focus, chart, status, shadow; mode-independent `radius.base`, `motion.*` | `color.action.primary`                        |
| Component               | Only where semantics are not enough                                                                                                                              | `sidebar.background`                          |
| Preset / theme document | Selects and overrides values; **defines no new token names**                                                                                                     | preset `default`; tenant theme documents (M2) |

Components consume semantic and component tokens only, never primitives.

### 5.3 Source layout (`packages/tokens`)

```
packages/tokens/
├── tokens.config.json            # prefix, selectors, base layers, presets, compat file
└── src/
    ├── primitives/*.tokens.json
    ├── semantic/{shared,light,dark}.tokens.json
    ├── components/{light,dark}.tokens.json
    ├── presets/<id>/…            # override-only layers per preset
    └── compat.json               # legacy CSS variable → token path
```

### 5.4 Precedence

Per mode: `base.shared → base[mode] → preset.shared → preset[mode]` (and, at runtime in
`@konfiqo/theme`, → tenant brand inputs → tenant overrides). Base layers define tokens; every
later layer may only override existing paths and must keep their `$type`.

### 5.5 Validation (token engine)

Value shape per `$type`, alias existence and type agreement, circular aliases (reported as the
full chain), completeness (light and dark define the same paths), duplicate base definitions,
preset override legality, compatibility targets. Errors print as `<file>: <token path>: <message>`.

### 5.6 Outputs (`@konfiqo/tokens`)

| File                      | Content                                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `css/tokens.css`          | Default preset: `:root { shared + light }`, `.dark { dark }`, `--ds-*` names                               |
| `css/compat.css`          | `:root, [data-ds-theme] { --primary: var(--ds-color-action-primary); … }` for every legacy public variable |
| `index.js` / `index.d.ts` | `tokens` (default preset maps), `compat`, `presets`, `TokenVariable` type                                  |
| `json/<preset>.json`      | Resolved `{ shared, light, dark }` maps per preset                                                         |

CSS variable names are `--ds-` + kebab-cased token path. The prefix is vendor-neutral on purpose
(white-label). Artifacts are generated into `dist/`, not committed, and must be byte-identical
across builds (CI diffs them).

## 6. Token engine

`@konfiqo/token-engine` owns loading and flattening DTCG files, validation, layer merging,
alias resolution and value formatting. It hands fully resolved tokens to **Style Dictionary 5**
for naming and the CSS format and writes the returned outputs itself in a fixed order. It does
not re-implement Style Dictionary's transforms or formats.

Platforms: `web` (`css/tokens.css`, `css/compat.css`, `index.js` + `index.d.ts` for the default
preset), `json` (`json/<preset>.json`: CSS variable → CSS value) and `data` (`data/<preset>.json`:
token path → `{ type, value }` in DTCG form, consumed by `@konfiqo/theme`).

```
pnpm tokens:validate
pnpm tokens:build [--preset <id>] [--platform web|json|data]
```

## 7. Styling and theming

**Web.** Components style themselves with CSS custom properties from `@konfiqo/tokens`,
encapsulated per component (CSS Modules compiled into `@konfiqo/react/styles.css`, D10). Theme and
color mode are CSS, not React state: the host loads the tokens CSS (or a tenant theme from
`toCss`) and toggles dark mode with the `.dark` class on an ancestor, exactly as the backoffice
does today. Components never re-render on a theme or mode change. `DesignSystemProvider` carries
only what CSS cannot: the `locale` for built-in strings and date formats (`tr` default, `en`) and
the `portalContainer` that overlays render into (the sandbox iframe's own body). Everything works
without a provider (Turkish strings, `document.body`). Under Next.js App Router the components
that need hooks or Radix are client components (`'use client'` per file); the rest render on the
server.

Variants are data attributes (`data-variant`, `data-size`, `data-tone`) whose values come from the
contracts in `@konfiqo/foundations`, so styles, types, stories and the manifest share one closed
vocabulary. `dist/manifest.json` lists every component with the theme tokens its CSS reads and
the CSS variables it declares (for example AppShell's `--ds-shell-*`).

**Compatibility.** The names and prop values pages use from the vendored `@konfiqo/ui` (Dialog
parts, `variant="destructive"`, `size="icon-sm"`, …) are deprecated shims over the final
components: they render through the final components (legacy Alert, DialogContent and
SheetContent keep the caller's own layout) and warn once in development; never in production or
where there is no `process` (browser bundles, the sandbox). `packages/react/COMPAT.md`
lists each with its replacement; they are removed in `@konfiqo/react@2.0.0` (D14).

**Native.** `DesignSystemProvider` exposes the generated theme object through React Context.
Components read it with `useTheme()` and build styles with `StyleSheet`; style objects are
memoised per theme so a theme change re-renders consumers once.

**Hooks.** Web: none for theming (CSS only); `useShell()` inside an `AppShell`. Native:
`useTheme()`, `useColorMode()`. Brands are gone with D12, and with them `useBrand` / `setBrand`.

**Runtime themes (`@konfiqo/theme`).** A tenant theme is a small _theme document_: a preset,
optional brand inputs (primary, neutral, accent), typography from font allowlists, radius,
density, motion level, and overrides limited to an allowlist (the tokens a legacy theme column
maps to). `validateThemeDocument` parses every value by its token type and returns all issues
as JSON Pointers; `resolveTheme` applies preset → brand inputs → typography, shape, density,
motion → overrides. Outputs: `toCss` (light, dark and compatibility blocks), `toCssVariables`
(one mode, resolved values) and `toNativeTheme` (one mode, React Native value forms).
`checkContrast` / `newContrastFailures` report WCAG AA for every text/surface pair; callers block
only new failures. No raw CSS and no JavaScript are ever accepted or injected. The package has no
runtime dependencies (preset data is embedded at build time) and ships ESM and CJS.

---

## 8. Build

- Libraries compile with `tsc` to ESM (`dist/*.js` + `.d.ts` + maps), `module: NodeNext`, so
  output runs in Node, bundlers, Next.js and Metro without a bundler step.
- `@konfiqo/react` (D10): `scripts/build-css.ts` compiles every `*.module.css` with Lightning CSS
  into `src/generated/styles/<stem>.ts` (class map, compiled by `tsc` with the components) and
  one `dist/styles.css` inside `@layer ds`. Class names are `ds-<stem>-<local>`: readable,
  hash-free, deterministic and white-label. Consumers import `@konfiqo/react/styles.css` once
  (Next.js) or inline it (sandbox); no consumer needs a CSS Modules loader. Keyframes are
  scoped the same way (`ds-spinner-spin`). The stylesheet has no `@import` and no `url()`, so it
  can be inlined anywhere; a test bundles the package with esbuild and renders it the way the
  sandbox does.
- `@konfiqo/react` also writes `dist/manifest.json` and generates `COMPAT.md` from
  `src/compat/shims.ts` (`compat:doc`; a test fails when it is stale).
- `apps/playground` (private) is a Next.js App Router app whose production build prerenders an
  AppShell page with server and client components; its build fails if the prerendered HTML lacks
  the expected markup.
- Turborepo: `build`, `typecheck`, `lint` and `test` depend on dependencies' `build`
  (`^build`), so any package can be verified alone (`pnpm turbo run test --filter=@konfiqo/foundations`).
- Every package builds on its own and through the root workspace.

---

## 9. Versioning and release

- Changesets, one fixed version for the five public packages (`tokens`, `theme`, `foundations`,
  `icons-react`, `react`; first release 1.0.0), `access: public`, license MIT.
- Publishable: `tokens`, `theme`, `foundations`, `icons-react`, `react`. Private: `token-engine`,
  `assets`, `react-native`, `icons-react-native` (until a consumer needs them), configs, tooling,
  apps.
- Registry: public npmjs under `@konfiqo`, via OIDC trusted publishing (same flow as
  `Konfiqo/client-sdk`); no token is stored in the repository.
- Publishing is tag-driven by [`publish-npm.yml`](.github/workflows/publish-npm.yml); the steps
  are in the README, "Releasing". It happens only on an explicit release decision, with the tag
  commit required to be on `main`.

## 10. Quality gates

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), every push to `main` and pull
request: frozen-lockfile install, Prettier check, package boundary check, `typecheck`, `lint`,
`test`, `build` for every package, build-determinism diff, and `changeset status` on pull
requests. Actions are pinned to commit SHAs.

Active since M3 in `@konfiqo/react`: React Testing Library behavior tests for every component
(keyboard, focus return, labelling, portals, time zones for dates), axe on every component test
and on every Storybook story, a test that fails on any unexpected `console.error` or
`console.warn`, a CSS lint (design-system tokens only, no color literals; viewport heights only in the shell),
white-label checks on `dist`, contract ↔ export ↔ story ↔ manifest parity, and the sandbox
bundle test.

Added by later milestones: React Native Testing Library (M4), Playwright E2E and layout checks
(M6), visual regression (M8).

---

## 11. Decision log

| #   | Decision                                                                                                                                                                                                                                   | Status             |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ |
| D1  | pnpm + Turborepo + Changesets monorepo, its own git repository at `konfiqo/design-system`.                                                                                                                                                 | Accepted (Phase 1) |
| D2  | npm scope `@konfiqo`.                                                                                                                                                                                                                      | Accepted (Phase 1) |
| D3  | TypeScript pinned to 6.0.x and ESLint to 9.x for typescript-eslint / eslint-plugin-react compatibility (§3).                                                                                                                               | Accepted (Phase 1) |
| D4  | ESM-only packages compiled by `tsc` with NodeNext resolution (§8).                                                                                                                                                                         | Accepted (Phase 1) |
| D5  | Package boundaries enforced by `tooling/scripts` from the first commit (§4).                                                                                                                                                               | Accepted (Phase 1) |
| D6  | ~~Brands are data directories~~ — superseded by D12.                                                                                                                                                                                       | Superseded (M1)    |
| D7  | Theme selection lives outside token files (tokens.config.json presets; tenant theme documents in `@konfiqo/theme`); token files stay pure DTCG.                                                                                            | Accepted (M1)      |
| D8  | CSS variable prefix `--ds-` (vendor-neutral, white-label safe).                                                                                                                                                                            | Accepted (Phase 1) |
| D9  | Generated token artifacts are not committed; determinism is verified in CI.                                                                                                                                                                | Accepted (Phase 1) |
| D10 | `@konfiqo/react` CSS Modules compile with Lightning CSS at build time into one `styles.css` (`@layer ds`, `ds-<stem>-<local>` classes and keyframes) plus class maps compiled by `tsc`; no bundler; no `@import` or `url()` in the output. | Accepted (M3)      |
| D11 | Whether to adopt the DTCG Resolver module for preset/theme sets once stable, instead of `tokens.config.json` layer lists.                                                                                                                  | Open               |
| D12 | Base tokens and presets live in `packages/tokens/src`; no `brands/` directory.                                                                                                                                                             | Accepted (M1)      |
| D13 | Packages are published publicly on npmjs (`access: public`, MIT).                                                                                                                                                                          | Accepted (M1)      |
| D14 | The `@konfiqo/ui` compatibility shims in `@konfiqo/react` (COMPAT.md) are removed in `@konfiqo/react@2.0.0`; 1.x is the Platform UI 1.5 line.                                                                                              | Accepted (M3)      |

---

## 12. Risks

| Risk                                                                 | Mitigation                                                                                                                  |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| DTCG is still evolving (resolver/theming not final).                 | Token files stay strictly within the published format; theming lives in `tokens.config.json` and theme documents (D7, D11). |
| Style Dictionary's own DTCG handling may diverge from our validator. | Engine resolves and validates before handing tokens to Style Dictionary; tests compare both.                                |
| Pinned TypeScript 6 / ESLint 9 age.                                  | Pins documented with their blockers (§3); upgrade is config-only.                                                           |
| React Native peer ranges (RN, Expo SDK, react-native-svg) move fast. | Peer ranges set in Phase 6 against the Expo SDK chosen then; mobile playground is the compatibility test.                   |
| Overlap with the existing `@konfiqo/ui` (vendored in backoffice).    | `@konfiqo/react` exports every name existing pages import, as deprecated shims (D14); backoffice adopts it in M5.           |
| Runtime themes as an injection vector.                               | Value-only JSON, schema-validated per `$type`, no CSS/JS (§7).                                                              |
| Visual regression flakiness across OS fonts.                         | Run in a pinned Playwright container in CI (Phase 8).                                                                       |
