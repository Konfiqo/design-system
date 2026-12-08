# Architecture

Konfiqo Design System: a code-first, multi-brand, cross-platform design system for React /
Next.js and React Native / Expo, driven by W3C DTCG design tokens.

This document is the source of truth for structure and rules. Anything enforced by tooling says
where it is enforced. Decisions are recorded in [§11](#11-decision-log); a change to a decision
updates its entry rather than adding prose elsewhere.

---

## 1. Goals and non-goals

**Goals**

- Several independent brands, each with light and dark themes and room for custom themes.
- One canonical token source (DTCG JSON) feeding web (CSS custom properties) and native
  (TypeScript objects), with generated TypeScript types.
- Build-time brand packages **and** validated runtime theme JSON.
- Accessible components on both platforms with shared design contracts, not shared code.
- Deterministic, independently buildable and versioned packages.
- A data model clean enough for a later Brand Studio to read and write.

**Non-goals (initial system)**

- No backend services. Everything runs as a local monorepo.
- No mandatory CSS framework (Tailwind) and no runtime CSS-in-JS.
- No identical implementation across web and native.
- No publishing without explicit authorization.

---

## 2. Repository layout

```
design-system/
├── apps/                    # leaves: nothing depends on an app
│   ├── docs/                #   Storybook (Phase 7)
│   ├── playground/          #   Next.js playground (Phase 7)
│   └── mobile-playground/   #   Expo playground (Phase 6–7)
├── brands/                  # DATA, not packages: DTCG sources per brand (Phase 2)
│   ├── brand-a/{identity,tokens/{primitives,semantic,components},assets}
│   └── brand-b/...
├── packages/
│   ├── typescript-config/   # private: strict tsconfig presets
│   ├── eslint-config/       # private: ESLint flat configs
│   ├── token-engine/        # build tooling: parse → validate → resolve → Style Dictionary
│   ├── tokens/              # generated artifacts (CSS vars, TS objects, d.ts)
│   ├── foundations/         # platform-neutral scales, motion, a11y constants, types
│   ├── assets/              # brand assets referenced by identity config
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
| `brands/*` are **not** workspace packages.                                            | They are pure data. Making them packages would add manifests, versions and build tasks to files that nothing imports; the token engine reads them by path and `@konfiqo/tokens` is the versioned output.                                        |
| `tooling/scripts` **is** a workspace package (`@konfiqo/workspace-scripts`, private). | It has its own dependencies and tests; as a package it is linted, type-checked and tested by the same Turborepo pipeline as everything else.                                                                                                    |
| `apps/*` hold only a README until their phase.                                        | Installing Storybook, Next.js and Expo before there is anything to render adds the heaviest dependencies to every install and CI run for no verification value. Each app is created, with a `package.json`, in the phase that gives it content. |
| A shared base token layer (`brands/base/`) will be added in Phase 2.                  | The precedence model starts from "base defaults" (§5.4); those need a home that is not a brand.                                                                                                                                                 |

---

## 3. Toolchain

| Tool       | Version                     | Notes                                                                                                                    |
| ---------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Node.js    | 24 (`.nvmrc`, `engines`)    | Tooling scripts run as `.ts` through Node's built-in type stripping.                                                     |
| pnpm       | 12.6 (`packageManager`)     | Workspaces; internal deps use `workspace:^`.                                                                             |
| Turborepo  | 2.11                        | Task graph and local cache (`turbo.json`).                                                                               |
| TypeScript | **6.0.x** (pinned `~6.0.3`) | TypeScript 7 exists, but `typescript-eslint` supports `<6.1`.                                                            |
| ESLint     | **9.39.x**                  | ESLint 10 exists, but `eslint-plugin-react` does not support it yet. pnpm prints a deprecation notice for 9.x; expected. |
| Prettier   | 3.10                        | Repository-wide formatting, checked in CI.                                                                               |
| Vitest     | 5.1                         | Unit tests for every package.                                                                                            |
| Changesets | 3.1                         | Independent versioning.                                                                                                  |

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

| Package                              | May depend on (runtime)                                 | Notes                                                              |
| ------------------------------------ | ------------------------------------------------------- | ------------------------------------------------------------------ |
| `typescript-config`, `eslint-config` | —                                                       | private leaves                                                     |
| `token-engine`                       | —                                                       | build tooling, never shipped in a UI bundle                        |
| `tokens`                             | —                                                       | `token-engine` as **devDependency only** (it builds the artifacts) |
| `assets`                             | —                                                       |                                                                    |
| `foundations`                        | `tokens`                                                |                                                                    |
| `icons-react`                        | `tokens`, `foundations`                                 | web only                                                           |
| `icons-react-native`                 | `tokens`, `foundations`                                 | native only                                                        |
| `react`                              | `tokens`, `foundations`, `assets`, `icons-react`        | web only                                                           |
| `react-native`                       | `tokens`, `foundations`, `assets`, `icons-react-native` | native only                                                        |
| `docs`, `playground` (apps)          | web packages + shared                                   | leaves                                                             |
| `mobile-playground` (app)            | native packages + shared                                | leaves                                                             |
| `workspace-scripts`                  | —                                                       | private tooling                                                    |

```
token-engine ··(dev)··> tokens ──> foundations ──┬──> icons-react ──────> react
                                                 ├──> icons-react-native ──> react-native
                                  assets ────────┴──> react / react-native
```

Rules:

1. **Web and native never depend on each other.** Shared meaning lives in `tokens` and
   `foundations`.
2. **No cycles**, including through `devDependencies`.
3. **Apps are leaves.**
4. Internal dependencies use the `workspace:` protocol.
5. Every publishable library: `"type": "module"`, a description and license, `sideEffects`
   declared, typed `exports["."]`, `files: ["dist"]`, `publishConfig.access: "restricted"`, and
   the scripts `build`, `typecheck`, `lint`, `test`, `clean`.

**Enforcement:** `pnpm check:workspace` runs
[`tooling/scripts/src/check.ts`](tooling/scripts/src/check.ts) against
[`policy.ts`](tooling/scripts/src/policy.ts), the executable form of this table. A package with
no policy entry fails the check. CI runs it on every push and pull request. Change this section
and `policy.ts` together.

---

## 5. Design tokens

### 5.1 Format

- **W3C DTCG** (Design Tokens Format Module) JSON is the only source of token values:
  `$value`, `$type`, `$description`, `$extensions`, groups, and `{group.token}` references.
- Files use the `.tokens.json` extension.
- Anything outside the DTCG format (brand identity, theme lists, override allowlists) lives in
  a separate, schema-validated `brand.json`, never as invented keys inside token files.
  Engine-specific metadata, if needed, goes under `$extensions["com.konfiqo.ds"]`, which the
  DTCG format reserves for exactly this purpose.

### 5.2 Four-part model

| Part                        | Contains                                                                                                                   | Example path                |
| --------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Primitive                   | Raw scales: colors, typography, spacing, sizing, radius, border, shadow, opacity, z-index, motion, breakpoints, icon sizes | `color.blue.600`, `space.4` |
| Semantic                    | Purpose-named aliases, identical names across themes: text, background, surface, border, action, status, focus, overlay    | `color.action.primary`      |
| Component                   | Only where a semantic token is not enough                                                                                  | `button.primary.background` |
| Brand / theme configuration | Selects sources and overrides values; **defines no new token names**                                                       | `brands/brand-a/brand.json` |

Semantic tokens reference primitives; component tokens reference semantics (or, when
unavoidable, primitives). Components consume semantic and component tokens only, never
primitives.

### 5.3 Brand source layout (Phase 2)

```
brands/brand-a/
├── brand.json                      # id, name, themes, defaultTheme, logos, typography, sources
├── identity/                       # logo and mark definitions referenced by brand.json
├── tokens/
│   ├── primitives/*.tokens.json
│   ├── semantic/light.tokens.json  # one file per theme, same token names
│   ├── semantic/dark.tokens.json
│   └── components/*.tokens.json
└── assets/
```

### 5.4 Precedence

```
base defaults  →  brand primitives  →  theme semantic overrides  →  allowed component overrides
(brands/base)     (brand tokens/primitives)  (semantic/<theme>)        (components, allowlisted)
```

Later layers override earlier ones by token path. An override must target a path that exists in
an earlier layer (no new names) and keep its `$type`. Component overrides are accepted only for
paths listed as overridable. Themes inherit from the brand's default theme, so a custom theme
lists only what differs.

### 5.5 Validation (token engine, Phase 2–3)

Schema and `$type` validation, reference existence, circular reference detection (reported as
the full chain), missing-token detection (every semantic name present in every theme), override
legality (§5.4). Errors name the file and token path.

### 5.6 Outputs (`@konfiqo/tokens`)

| Target  | Artifact                                                                              |
| ------- | ------------------------------------------------------------------------------------- |
| Web     | CSS custom properties scoped as `[data-brand="<id>"][data-mode="<theme>"] { --ds-… }` |
| Native  | Typed TypeScript objects per brand × theme                                            |
| Both    | Generated TypeScript declarations for token names and value types                     |
| Runtime | JSON Schema for runtime theme files                                                   |

CSS variable names are `--ds-` + kebab-cased token path (`color.action.primary` →
`--ds-color-action-primary`). The prefix is brand-neutral on purpose: white-label deployments
must not expose the vendor name.

Artifacts are generated into `dist/`, not committed. They must be byte-identical across builds;
CI rebuilds and diffs every `dist/` file.

---

## 6. Token engine

`@konfiqo/token-engine` owns: reading brand sources, DTCG parsing, schema validation, reference
resolution, cycle detection, override merging, theme resolution, and orchestrating
**Style Dictionary** (v5) for platform transforms and formats. The engine adds the validation
and resolution model around Style Dictionary; it does not re-implement transforms or formats.

CLI (exposed at the root in Phase 3):

```
pnpm tokens:validate
pnpm tokens:build [--brand <id>] [--platform web|native]
```

---

## 7. Styling and theming

**Web.** Components style themselves with CSS custom properties from `@konfiqo/tokens`,
encapsulated per component (CSS Modules). `DesignSystemProvider` sets `data-brand` and
`data-mode` on its root element; switching theme changes attributes, not React state consumed
by every component, so components do not re-render on theme change. System color scheme is
supported via `mode="system"`. Works under Next.js App Router (provider is a client
component; theme CSS is static and server-renderable, avoiding a flash of the wrong theme).

**Native.** `DesignSystemProvider` exposes the generated theme object through React Context.
Components read it with `useTheme()` and build styles with `StyleSheet`; style objects are
memoised per theme so a theme change re-renders consumers once.

**Hooks (both platforms):** `useTheme()`, `useBrand()`, `useColorMode()`, `setTheme()`,
`setBrand()`.

**Runtime themes.** A runtime theme is JSON containing token values only, validated against
the generated JSON Schema before use: known token paths, values legal for their `$type`. No raw
CSS and no JavaScript are ever accepted or injected.

---

## 8. Build

- Libraries compile with `tsc` to ESM (`dist/*.js` + `.d.ts` + maps), `module: NodeNext`, so
  output runs in Node, bundlers, Next.js and Metro without a bundler step.
- `@konfiqo/react` will need CSS Module processing, which `tsc` cannot do. The bundler choice
  for that package is made in Phase 5 and recorded in §11.
- Turborepo: `build`, `typecheck`, `lint` and `test` depend on dependencies' `build`
  (`^build`), so any package can be verified alone (`pnpm turbo run test --filter=@konfiqo/foundations`).
- Every package builds on its own and through the root workspace.

---

## 9. Versioning and release

- Changesets, independent versions, `access: restricted`.
- Publishable: `tokens`, `token-engine`, `foundations`, `assets`, `react`, `react-native`,
  `icons-react`, `icons-react-native`. Private: configs, tooling, apps.
- Private registry: configured per environment through `.npmrc`
  (`@konfiqo:registry=…` and `_authToken=${NPM_TOKEN}`); no token is committed.
- **There is no publish workflow.** One is added only after explicit authorization, and then
  through OIDC trusted publishing, with the tag commit required to be on `main`.

---

## 10. Quality gates

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)), every push to `main` and pull
request: frozen-lockfile install, Prettier check, package boundary check, `typecheck`, `lint`,
`test`, `build` for every package, build-determinism diff, and `changeset status` on pull
requests. Actions are pinned to commit SHAs.

Added by later phases: token schema/reference/cycle/completeness tests (2–3), React Testing
Library (5), React Native Testing Library (6), Playwright E2E, axe accessibility checks and
visual regression (7–8).

---

## 11. Decision log

| #   | Decision                                                                                                          | Status                                |
| --- | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| D1  | pnpm + Turborepo + Changesets monorepo, its own git repository at `konfiqo/design-system`.                        | Accepted (Phase 1)                    |
| D2  | npm scope `@konfiqo`.                                                                                             | Accepted (Phase 1)                    |
| D3  | TypeScript pinned to 6.0.x and ESLint to 9.x for typescript-eslint / eslint-plugin-react compatibility (§3).      | Accepted (Phase 1)                    |
| D4  | ESM-only packages compiled by `tsc` with NodeNext resolution (§8).                                                | Accepted (Phase 1)                    |
| D5  | Package boundaries enforced by `tooling/scripts` from the first commit (§4).                                      | Accepted (Phase 1)                    |
| D6  | Brands are data directories, not packages (§2).                                                                   | Accepted (Phase 1)                    |
| D7  | Brand identity and theme selection in `brand.json`; token files stay pure DTCG (§5.1).                            | Accepted (Phase 1); schema in Phase 2 |
| D8  | CSS variable prefix `--ds-` (vendor-neutral, white-label safe).                                                   | Accepted (Phase 1)                    |
| D9  | Generated token artifacts are not committed; determinism is verified in CI.                                       | Accepted (Phase 1)                    |
| D10 | Bundler for `@konfiqo/react` CSS Modules.                                                                         | Open (Phase 5)                        |
| D11 | Whether to adopt the DTCG Resolver module for theme/brand sets once stable, instead of `brand.json` source lists. | Open (Phase 2)                        |

---

## 12. Risks

| Risk                                                                 | Mitigation                                                                                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| DTCG is still evolving (resolver/theming not final).                 | Token files stay strictly within the published format; theming lives in `brand.json` (D7, D11).                     |
| Style Dictionary's own DTCG handling may diverge from our validator. | Engine resolves and validates before handing tokens to Style Dictionary; tests compare both.                        |
| Pinned TypeScript 6 / ESLint 9 age.                                  | Pins documented with their blockers (§3); upgrade is config-only.                                                   |
| React Native peer ranges (RN, Expo SDK, react-native-svg) move fast. | Peer ranges set in Phase 6 against the Expo SDK chosen then; mobile playground is the compatibility test.           |
| Overlap with the existing `@konfiqo/ui` (vendored in backoffice).    | Separate packages and names; adoption or migration of backoffice is out of scope until this system reaches Phase 5. |
| Runtime themes as an injection vector.                               | Value-only JSON, schema-validated per `$type`, no CSS/JS (§7).                                                      |
| Visual regression flakiness across OS fonts.                         | Run in a pinned Playwright container in CI (Phase 8).                                                               |
