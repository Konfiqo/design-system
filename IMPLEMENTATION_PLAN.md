# Implementation plan

Work follows the Platform UI 1.5 spec (private vault: `ui/specs/2026-12-08-platform-ui-1-5-design.md`),
split into milestones. Each milestone has its own detailed plan in the vault (`ui/plans/`) and a
GitHub issue; the "Platform UI 1.5.0" GitHub Project tracks them across repositories. A milestone
is complete only when its exit criteria are verified. Architecture and rules:
[`ARCHITECTURE.md`](ARCHITECTURE.md).

Status: ✅ done and verified · 🟡 in progress · ⬜ not started

| #   | Milestone                                                                               | Repo(s)             | Issue                                                   | Status |
| --- | --------------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------- | ------ |
| P1  | Repository foundation                                                                   | design-system       | —                                                       | ✅     |
| M1  | Base tokens, token engine, compatibility layer                                          | design-system       | [#1](https://github.com/Konfiqo/design-system/issues/1) | ✅     |
| M2  | `@konfiqo/theme`: theme document, validation, resolution, contrast, CSS + native output | design-system       | [#2](https://github.com/Konfiqo/design-system/issues/2) | ✅     |
| M3  | `@konfiqo/react` components (final APIs, then deprecated compat shims)                  | design-system       | [#3](https://github.com/Konfiqo/design-system/issues/3) | ✅     |
| M4  | API stores themes as validated documents                                                | api                 | api#602                                                 | ⬜     |
| M5  | Backoffice theming and rebuilt theme settings                                           | backoffice          | backoffice#462                                          | ⬜     |
| M6  | App shell rebuild and scroll fixes                                                      | backoffice          | backoffice#463                                          | ⬜     |
| M7  | `@konfiqo/react` and full theme in the sandbox and module pages                         | backoffice, modules | backoffice#464                                          | ⬜     |
| M8  | Distribution (public npmjs) and 1.5.0 release                                           | all                 | [#4](https://github.com/Konfiqo/design-system/issues/4) | ⬜     |

Order: M1 → M2 → (M3 ∥ M4) → M5 → M6 → M7 → M8.

## P1 — Repository foundation ✅

pnpm workspace, Turborepo, strict TypeScript and ESLint presets, package boundaries enforced by
`pnpm check:workspace` (with unit tests), Changesets, CI. Verified locally (35/35 tasks, boundary
violations rejected, deterministic builds) and on GitHub Actions (first `main` run green).

## M1 — Base tokens, token engine, compatibility layer ✅

Token engine (load, validate, layer, resolve, format, Style Dictionary build, CLI) and
`@konfiqo/tokens` (primitives, semantic light/dark, sidebar components, `default` preset,
57-variable compatibility map). Verified 2026-12-08:

- `TURBO_FORCE=true pnpm validate` → 35/35 tasks; engine 48 tests, tokens 8 tests.
- The default preset reproduces every legacy variable's value in light and dark.
- Two forced builds are byte-identical (81 `dist` files).
- A broken alias fails `pnpm tokens:validate` with
  `…/semantic/dark.tokens.json: color.text.default: references missing token "color.neutral.999"`.

## M2 — `@konfiqo/theme` ✅

Theme documents (schema, validation with JSON Pointer issues, override allowlist, font
allowlists), resolution over presets (neutral ramps, brand primary/accent ramps, typography,
radius, density, motion, overrides), WCAG contrast report, `toCss` / `toCssVariables` /
`toNativeTheme`, ESM + CJS. `@konfiqo/tokens` gained the nine backoffice presets, chart colors
6–10, control sizes and the `data` artifact. Verified 2026-12-08:

- `TURBO_FORCE=true pnpm validate` → 39/39 tasks; engine 49, tokens 20, theme 138 + 2 (CJS) tests.
- Every ported preset reproduces the backoffice's current theme CSS (except the listed contrast
  corrections), through the token build and through `resolveTheme` + `toCssVariables`.
- `toCss` for the default preset equals the built `tokens.css` + `compat.css`.
- Two forced builds are byte-identical (273 `dist` files).
- Every preset meets WCAG AA for every text/surface pair, and so does every combination of
  preset × neutral × brand primary (tested). The legacy presets did not; 31 values were changed by
  a fixed rule and are listed in `packages/tokens/test/fixtures/contrast-corrections.json` (user
  decision 2026-12-08). Everything else reproduces the legacy themes exactly.

## M3 — `@konfiqo/react` components ✅

42 components with final, props-first APIs on Radix (layout, typography, actions, forms,
display, overlays, dates, app shell), each with a contract in `@konfiqo/foundations`, stories
and behavior tests; `@konfiqo/icons-react` (`Icon` over Lucide); one `styles.css` in layer `ds`
(D10) and `manifest.json`; deprecated shims for every `@konfiqo/ui` name and prop value existing
pages use (`COMPAT.md`, removed in 2.0.0, D14); a Next.js playground. Verified 2026-12-08:

- `TURBO_FORCE=true pnpm validate` → 47/47 tasks; react 502 tests (49 files), foundations 12,
  icons-react 8, theme 138, tokens 21, engine 49, workspace scripts 11.
- axe passes on every component test and every story; no test logs an unexpected
  `console.error` or `console.warn`.
- Storybook builds (42 components, 119 stories); the playground's production build prerenders
  an AppShell page with server and client components (prerender check passed).
- The package bundles with esbuild and renders a Dialog into a given portal container, as the
  sandbox will; `styles.css` has no `@import` or `url()`.
- Every name the scan of existing module and backoffice pages found (49 names, 15 legacy prop
  values) is exported and renders like its replacement, with one development warning each.
- Two forced builds are byte-identical (431 `dist` files, `styles.css` and `manifest.json`
  included).
