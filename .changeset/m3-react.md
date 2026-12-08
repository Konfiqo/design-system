---
'@konfiqo/react': minor
'@konfiqo/foundations': minor
'@konfiqo/icons-react': minor
'@konfiqo/tokens': minor
---

M3: `@konfiqo/react` — 42 accessible components (layout, typography, actions, forms, display, overlays, dates, app shell) with props-first APIs, one `styles.css` in the cascade layer `ds`, a component manifest and an optional `DesignSystemProvider` (locale, portal container). The names and prop values of the vendored `@konfiqo/ui` keep working as deprecated shims that warn once in development; `COMPAT.md` lists their replacements, and they are removed in 2.0.0.

`@konfiqo/foundations` adds the component contracts (`CONTRACTS`, `defineContract`, `PropValues`) and scales. `@konfiqo/icons-react` adds `Icon`, which sizes Lucide icons with tokens and is decorative unless labelled. `@konfiqo/tokens` adds `color.overlay.scrim` and the `size.shell.*` tokens.
