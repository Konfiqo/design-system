# @konfiqo/theme

Runtime theme documents for every Konfiqo surface: validation, resolution over presets, contrast
checks, CSS and native output. Platform-neutral, no runtime dependencies, ESM and CJS.

```js
import { resolveTheme, toCss, validateThemeDocument } from '@konfiqo/theme'; // ESM
const { resolveTheme, toCss } = require('@konfiqo/theme'); // CommonJS (e.g. a NestJS API)
```

## Theme document

```jsonc
{
  "schemaVersion": 1,
  "name": "Acme",
  "preset": "default", // PRESET_IDS: default, classic, midnight-ocean, corporate-blue, forest, …
  "brand": { "primary": "oklch(0.55 0.2 260)", "neutral": "slate", "accent": "#f59e0b" },
  "typography": { "fontFamily": "Inter", "fontFamilyMono": "JetBrains Mono" },
  "shape": { "radius": "md" }, // none | sm | md | lg | full
  "density": "comfortable", // compact | comfortable
  "motion": { "level": "standard" }, // none | subtle | standard
  "overrides": {
    "shared": { "radius.base": "0.75rem" },
    "light": { "sidebar.background": "#f8fafc" },
    "dark": {},
  },
}
```

Every input but `schemaVersion`, `name` and `preset` is optional; an absent input keeps the
preset's value, so `{ "schemaVersion": 1, "name": "Acme", "preset": "forest" }` reproduces the
Forest preset exactly. `validateThemeDocument(input)`
returns `{ ok: true, document }` with values normalized to canonical CSS, or
`{ ok: false, issues: [{ path: '/brand/primary', message }] }` with every issue at once.

- **Values** are parsed per token type: colors (`#rgb[a]`, `#rrggbb[aa]`, `rgb()`, `hsl()`,
  `oklch()`, `transparent`), lengths (`px`, `rem`), durations (`ms`, `s`), `cubic-bezier()`,
  shadows. Nothing else is accepted.
- **Overrides** may target only `OVERRIDE_PATHS` — the tokens a legacy theme column maps to —
  under `shared` (radius, motion) or `light`/`dark` (colors, shadows).
- **Fonts** come from `SANS_FONTS` / `MONO_FONTS`, set through `typography` only.

A document that validates always validates again in its normalized form and always resolves:
values are finite and in range (colors in gamut ranges, radius ≥ 0, shadow blur ≥ 0, at most 8
shadow layers). At most 50 issues are returned.

## Resolution

`resolveTheme(input)` validates and applies the steps below, in order. On an invalid document it
throws `ThemeError` with `issues`. The ESM and CJS builds are separate copies, so check
`error.name === 'ThemeError'` rather than `instanceof` when both may be loaded. Preset data and
resolved themes are deeply frozen.

| Step            | Effect                                                                                                                                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| preset          | `presetTokens(preset)`                                                                                                                                                                                                        |
| `brand.neutral` | surfaces (incl. glass), text, borders, secondary action and sidebar take the chosen neutral at the identity E lightness of each role; ambient fields refit                                                                    |
| `brand.primary` | action primary and accent = the input (light) / ramp 400 (dark); readable on-primary; focus ring = ramp 500 / 400 at 35 % / 50 %; tinted button shadow; accent pairs; `color.ambient.1` (and `.2` at +150° without an accent) |
| `brand.accent`  | accent surfaces and their text from the accent ramp; `color.ambient.2` from the accent hue                                                                                                                                    |
| `typography`    | `font.family.sans` / `font.family.mono` with system fallbacks                                                                                                                                                                 |
| `shape.radius`  | `radius.base` = `radius.none` … `radius.lg`; `full` = `radius.2xl` (1rem); component radii scale with it (also after a `radius.base` override)                                                                                |
| `density`       | `compact`: `size.control.*` × 0.875                                                                                                                                                                                           |
| `motion.level`  | `none`: durations `0ms`, no hover lift; `subtle`: no hover lift                                                                                                                                                               |
| `overrides`     | applied last                                                                                                                                                                                                                  |

**Ambient fields.** A brand colour gives the fields its hue only: lightness and a chroma ceiling
are fixed per canvas tone (light canvas: L 0.874 / 0.921, C ≤ 0.062 / 0.044; dark canvas: L
0.389 / 0.422, C ≤ 0.08 / 0.071), then the field moves toward the canvas lightness until body
and muted text over it (at `ambient.opacity`) reach AA. Any primary gives a calm field.

## Outputs

Outputs format token values without re-validating them: pass themes from `resolveTheme` or
`presetTokens`, not token maps from elsewhere.

- `toCss(theme, { light?, dark?, compat? })` — `:root { shared + light }`, `.dark { dark }`, and
  the compatibility block (`:root, [data-ds-theme] { --primary: var(--ds-…); … }`).
- `toCssVariables(theme, mode)` — every `--ds-*` and legacy variable of one mode with its
  resolved value (never `var()`), for the sandbox's `useTheme()`.
- `toNativeTheme(theme, mode)` — nested by token path (`theme.color.action.primary`), colors as
  `#rrggbb` / `rgba()`, lengths in px (rem × 16), durations in ms, shadows as RN objects. Typed
  as `NativeTheme`.

## Contrast

`checkContrast(theme)` measures every text/surface pair in `CONTRAST_PAIRS` in both modes (WCAG
2.x; translucent text is composited over its surface, translucent surfaces over the mode's
canvas, the canvas over white or black). `pass` uses the exact ratio; `ratio` is rounded. `newContrastFailures(before, after)` returns only new
failures: block saving on those. For a new theme, `before` is its preset's report.

Guarantees (tested): every preset meets AA for every pair in both modes, and so does every
combination of preset, neutral and brand primary. Button text on a brand primary is the
theme's light or dark ink, or pure white/black when neither reaches AA.

## Data

Preset data comes from `@konfiqo/tokens` (`data/<preset>.json`) and is embedded at build time
(`scripts/generate-data.ts` → `src/generated/data.ts`, stored as diffs against `default`).

## Legacy themes

Themes stored before theme documents (one column per CSS variable) convert with
`fromLegacyTheme(theme, name)` → `{ document, notes, lossless }`:

- the preset needing the fewest overrides, the row's light primary as `brand.primary` when it
  differs, allowlisted fonts and the motion level, and an override for every legacy variable the
  preset does not already reproduce;
- values are compared parsed (`#FFF` equals `rgb(255, 255, 255)`); CSS named colors, legal in the
  old CSS, become hex;
- where the row still holds a preset value that changed since (a WCAG AA correction, or the
  identity E restyle: canvas, surfaces, statuses, shape, elevation, chart colours), the new value
  is used, so an untouched row gets the current look; any value the tenant chose stays as it was;
- on a row with its own primary, brand-derived variables it did not change (focus ring, accent and
  sidebar colours, dark primary) are left to `brand.primary` instead of taking the default's blue
  identity-E accents;
- the old default font `Inter` (stored by every untouched row) takes the preset font (Manrope in
  `default`); any other allowlisted font is kept;
- `notes` lists what could not be carried over (`lossy: true` changes what tenants see; a font
  outside the allowlist is `lossy: false`), and every contrast pair that fails AA in the result but
  passes in the preset (`/contrast/<mode>/<text>/<surface>`, `lossy: true`): a kept tenant text
  colour can fall below AA over the new canvas or ambient fields. `lossless` is true when
  `compareLegacyConversion(theme, document)` is empty and there is no lossy note.

`legacyThemeVariables(theme, mode)` is what the backoffice shows for a legacy row (its
`globals.css` defaults plus the injected tenant theme), the reference those comparisons use.
