# @konfiqo/theme

## 1.2.0

No changes in this release.

## 1.1.1

No changes in this release.

## 1.1.0

No changes in this release.

## 1.0.0

### Major Changes

- 990a437: First public release on npmjs.

### Minor Changes

- 7bca443: New `color.focus.solid` token: the solid focus ring components draw (2px, 2px offset), with
  `color.focus.ring` as the soft halo outside it. It follows `color.action.accent`; `resolveTheme`
  falls back to `color.action.primary`, then to ink (`color.text.default`), in a mode where the
  accent is below 3:1 on the canvas or the card, so a pale brand colour never hides keyboard
  focus. `checkContrast` reports the ring on canvas, card and glass at the 3:1 non-text threshold
  (`ContrastResult.required` is 3 for those pairs; `NON_TEXT_RATIO` is exported).
- 7bca443: Visual identity E ("spatial glass") is the base design language. Tokens: Manrope, a 14px
  `radius.base` with proportional `radius.control/item/popover/card/layer` (plus an unscaled
  `radius.pill`), a `type.*` scale
  (display, title, section, body, label), a tinted canvas with opaque cards, glass surfaces
  (`color.surface.glass`, `glass-strong`, `color.border.glass`, `glass.blur*`), ambient fields
  (`color.ambient.1/2`, `ambient.opacity`, `ambient.blur`), `color.action.accent`,
  `color.text.secondary`, `color.surface.subtle`, `color.border.strong`, a 3px/2px accent focus
  ring, soft elevation (`shadow.card/raised/layer/control/action-primary/action-accent`) and
  validated chart palettes. Presets keep their colours and fonts, no longer override
  `radius.base`, and set their own ambient fields, accent, focus ring and chart 1–4. Legacy
  variables (`--primary`, `--card`, `--radius`, `--chart-N`, `--shadow-card`, …) carry the new
  values. Theme: brand inputs derive calm ambient fields (primary hue, low fixed chroma; accent
  or primary + 150° for the second), a tenant radius scales every component radius, the brand
  primary also fills the accent action and tints the button shadow, and `checkContrast` also
  checks body text on glass and over the ambient fields.

  Theme API changes: `checkContrast` returns more pairs (muted and secondary text on card, text on
  glass, text over the ambient fields, on-accent), so stored baselines compared with
  `newContrastFailures` see these as new; new export `pairContrast`; the legacy change entries carry
  a `reason` (`contrast` | `identity-e`). Legacy conversion (`fromLegacyTheme`) restyles untouched
  rows to identity E (values the row still holds from its preset, and the old default font Inter),
  keeps every tenant-chosen value, derives the accents of branded rows from their primary, and
  reports a lossy `/contrast/…` note for any pair that falls below AA.

- fbed8b2: M2: `@konfiqo/theme` — theme documents (validation, override allowlist, font allowlists), resolution over presets (neutral and brand ramps, typography, radius, density, motion, overrides), WCAG contrast report, and `toCss` / `toCssVariables` / `toNativeTheme`; ESM and CJS, no runtime dependencies.

  `@konfiqo/tokens` adds the nine ported backoffice presets (every preset meets WCAG AA; 31 values changed from the legacy themes, listed in `test/fixtures/contrast-corrections.json`), chart colors 6–10, control sizes and the `data/<preset>.json` artifact.

- ca2cbab: Converts themes stored before theme documents: `fromLegacyTheme` builds a document (closest preset, brand primary, allowlisted fonts, motion level, overrides) whose resolution reproduces the legacy variables, applying the preset contrast corrections only to values that still equal the old preset value; `compareLegacyConversion` and `legacyThemeVariables` verify it, and `applyLegacyEditToDocument` applies a pre-1.5 client's legacy edit onto an existing document, writing only what changed.
