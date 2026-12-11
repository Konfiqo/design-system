# @konfiqo/tokens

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
- 7bca443: Every component takes the identity E look. API additions: `PageHeader.eyebrow`, the Button
  `accent` variant; the Tabs default becomes `pill`.

  - Buttons are pills (primary ink with a tinted shadow, new `accent` variant in the brand colour
    with its tinted shadow, raised card-coloured secondary, ghost, tinted danger; a confirmation
    dialog's footer makes danger solid and secondary muted); IconButton is round. Badges are pills
    that size a leading icon glyph.
  - Tabs default to the segmented pill track with a raised selected pill (`pill`); `line` (bold
    active tab, accent underline) stays available as an opt-in.
  - Fields (Input, Textarea, NativeSelect, Select, DatePicker) are 4px taller than buttons
    (36 / 44 / 48), 14px radius, muted fill, stronger border on hover, tinted invalid state;
    Label is bold. Field now renders its help text (`description`) under the control, followed by
    the error (it was between the label and the control); `aria-describedby` order is unchanged. Switch, Checkbox and Radio fill with
    the accent colour.
  - Card: 24px, no visible border, soft elevation. Table: muted header row, 14px rows, hover tint,
    selected row = accent tint with a 3px accent bar, tabular numerals.
  - Dialog: 28px opaque card over a blurred scrim. Sheet: a floating glass panel inset 16px from
    the viewport edges, 28px radius, a round close button ("Kapat") top-right, actions pinned under
    the scrolling body, fields on the card colour.
  - DropdownMenu, Popover, Tooltip and Select content are glass (18px; 12px items).
  - EmptyState sits on a subtle surface with the icon on an ambient-gradient tile (the icon is now
    wrapped in a tile element). Skeleton text lines are pills; Alert is a tinted card; Progress and
    Calendar use the accent; Heading sizes follow the type scale (2xl = display, xl = title,
    md = section).
  - AppShell renders the ambient colour fields on a fixed, non-scrolling layer behind the shell
    (an `aria-hidden` element); the Sidebar is a floating glass panel inset from the viewport edge
    (68px rail when collapsed) with a raised active item; TopBar is shell glass.
  - New: `PageHeader` `eyebrow` (a short section name above the title, which is now the display
    size). Contract updated in `@konfiqo/foundations`.
  - Glass surfaces fall back to the opaque card surface with `prefers-reduced-transparency:
reduce` and to system colours (`Canvas`, `CanvasText`, `ButtonBorder`) with
    `forced-colors: active`; the ambient layer is hidden in both.
  - Focus is a solid 2px ring in `color.action.accent` at a 2px offset (3:1 on canvas, card and
    glass in every preset) with the soft `color.focus.ring` halo outside it.
  - Tokens: `size.control` is 32 / 40 / 44px (was 32 / 36 / 40),
    `size.shell.sidebar-collapsed` is 5.25rem (the 68px rail plus its 16px inset) and
    `focus.ring-width` is 2px (was 3px).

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

- 2d2b8d2: M3: `@konfiqo/react` — 42 accessible components (layout, typography, actions, forms, display, overlays, dates, app shell) with props-first APIs, one `styles.css` in the cascade layer `ds`, a component manifest and an optional `DesignSystemProvider` (locale, portal container). The names and prop values of the vendored `@konfiqo/ui` keep working as deprecated shims that warn once in development; `COMPAT.md` lists their replacements, and they are removed in 2.0.0.

  `@konfiqo/foundations` adds the component contracts (`CONTRACTS`, `defineContract`, `PropValues`) and scales. `@konfiqo/icons-react` adds `Icon`, which sizes Lucide icons with tokens and is decorative unless labelled. `@konfiqo/tokens` adds `color.overlay.scrim` and the `size.shell.*` tokens.
