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
- `compat.json` — the 57 legacy variables and the token each maps to.

The `default` preset reproduces the platform's pre-1.5 default theme exactly; `test/compat.test.ts`
enforces it against `test/fixtures/legacy-default.json`.

## Commands

```sh
pnpm tokens:validate   # from the repo root
pnpm tokens:build      # writes dist/
```
