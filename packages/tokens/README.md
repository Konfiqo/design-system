# @konfiqo/tokens

Konfiqo's base design tokens (W3C DTCG) and the artifacts built from them.

```js
import { tokens, compat, presets } from '@konfiqo/tokens';
import '@konfiqo/tokens/css/tokens.css'; // --ds-* variables, :root (light) + .dark
import '@konfiqo/tokens/css/compat.css'; // legacy variables (--primary, --status-*, …) as aliases
```

| Export               | Content                                                                |
| -------------------- | ---------------------------------------------------------------------- |
| `css/tokens.css`     | Default preset: `:root { shared + light }`, `.dark { dark }`           |
| `css/compat.css`     | `:root, [data-ds-theme]`: every legacy public variable → `var(--ds-…)` |
| `tokens`             | `{ shared, light, dark }`: CSS variable → value for the default preset |
| `compat`             | Legacy variable → `--ds-*` variable                                    |
| `presets`            | `{ id, name }[]`                                                       |
| `json/<preset>.json` | Resolved `{ shared, light, dark }` per preset                          |

## Sources

`tokens.config.json` lists the layers; sources live in `src/`:

- `primitives/` — color ramps, spacing, radius, border, typography, motion, opacity, z-index,
  breakpoints, icon sizes.
- `semantic/shared.tokens.json` — mode-independent semantics (`radius.base`, `motion.hover-lift`).
- `semantic/{light,dark}.tokens.json` — surface, text, action, border, focus, chart, status, shadow.
- `components/{light,dark}.tokens.json` — sidebar.
- `presets/<id>/{shared,light,dark}.tokens.json` — override-only layers for the presets ported
  from the backoffice gallery (`classic`, `midnight-ocean`, `corporate-blue`, `forest`, `sunset`,
  `bloom`, `paper`, `mono`, `neon-pulse`).
- `compat.json` — the 57 legacy variables plus `--chart-6` … `--chart-10`, and the token each maps to.

The `default` preset reproduces the platform's pre-1.5 default theme exactly; `test/compat.test.ts`
enforces it against `test/fixtures/legacy-default.json`; `test/presets.test.ts` does the same for
every ported preset against `test/fixtures/legacy-presets.json` (captured from the backoffice's
`buildThemeCss()`).

**Contrast corrections.** Every preset meets WCAG AA (4.5) for every text/surface pair. Where
the legacy theme did not, the value was changed by a fixed rule (text moves just enough on its
own side; light text on a light fill becomes the dark ink; otherwise the fill darkens or
lightens just enough, keeping its hue). Each change is listed in
`test/fixtures/contrast-corrections.json`; the compatibility tests compare against the legacy
fixtures except those entries and fail on any unlisted change or stale entry.

## Commands

```sh
pnpm tokens:validate   # from the repo root
pnpm tokens:build      # writes dist/
```
