---
'@konfiqo/theme': minor
'@konfiqo/tokens': minor
'@konfiqo/token-engine': minor
---

M2: `@konfiqo/theme` — theme documents (validation, override allowlist, font allowlists), resolution over presets (neutral and brand ramps, typography, radius, density, motion, overrides), WCAG contrast report, and `toCss` / `toCssVariables` / `toNativeTheme`; ESM and CJS, no runtime dependencies.

`@konfiqo/tokens` adds the nine ported backoffice presets (every preset meets WCAG AA; 31 values changed from the legacy themes, listed in `test/fixtures/contrast-corrections.json`), chart colors 6–10, control sizes and the `data/<preset>.json` artifact. `@konfiqo/token-engine` adds the `data` platform.
