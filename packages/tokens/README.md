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
- `semantic/shared.tokens.json` — mode-independent semantics (`radius.*` scale from `radius.base`, `type.*` scale, `focus.*`, glass/overlay/ambient blur, `motion.hover-lift`).
- `semantic/{light,dark}.tokens.json` — surface, text, action, border, focus, chart, status, shadow.
- `components/{light,dark}.tokens.json` — sidebar.
- `presets/<id>/{shared,light,dark}.tokens.json` — override-only layers for the presets ported
  from the backoffice gallery (`classic`, `midnight-ocean`, `corporate-blue`, `forest`, `sunset`,
  `bloom`, `paper`, `mono`, `neon-pulse`).
- `compat.json` — the 57 legacy variables plus `--chart-6` … `--chart-10`, and the token each maps to.

**Visual identity E (spatial glass)** is the base: Manrope, a 14px `radius.base` with proportional
component radii (control, item, popover, card, layer, pill), a tinted canvas with opaque cards,
translucent glass surfaces for the shell and floating layers (`color.surface.glass`,
`glass-strong`, `color.border.glass`, `glass.blur*`), two ambient fields (`color.ambient.1/2`,
`ambient.opacity`, `ambient.blur`), soft elevation (`shadow.card/raised/layer/control/action-*`)
and validated chart palettes. Presets change colour and font only: none overrides `radius.base`,
and each sets its own ambient fields, accent action, focus ring and chart 1–4 (validated for
lightness band, chroma, CVD separation and 3:1 contrast on its card surface).

`test/compat.test.ts` compares the `default` preset with the platform's pre-1.5 default theme
(`test/fixtures/legacy-default.json`); `test/presets.test.ts` does the same for every ported
preset against `test/fixtures/legacy-presets.json` (captured from the backoffice's
`buildThemeCss()`). Both fail on any difference not listed in the changes table below.

**Changes table.** `test/fixtures/contrast-corrections.json` lists every legacy variable whose
value changed, with its `reason`:

- `contrast` — every preset meets WCAG AA (4.5) for every text/surface pair. Where the legacy
  theme did not, the value was changed by a fixed rule (text moves just enough on its own side;
  light text on a light fill becomes the dark ink; otherwise the fill darkens or lightens just
  enough, keeping its hue).
- `identity-e` — the value identity E gives the variable (shape, elevation, statuses, popover,
  chart 1–4, and for `default` every surface and ink).

The compatibility tests compare against the legacy fixtures except those entries and fail on any
unlisted change or stale entry. `@konfiqo/theme` legacy conversion applies an entry to a stored
row that still holds the entry's legacy value, so untouched rows get the new look.

## Commands

```sh
pnpm tokens:validate   # from the repo root
pnpm tokens:build      # writes dist/
```
