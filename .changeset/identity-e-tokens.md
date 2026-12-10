---
'@konfiqo/tokens': minor
'@konfiqo/theme': minor
---

Visual identity E ("spatial glass") is the base design language. Tokens: Manrope, a 14px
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
