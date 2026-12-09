---
'@konfiqo/react': minor
'@konfiqo/foundations': minor
'@konfiqo/tokens': minor
---

Every component takes the identity E look. API additions: `PageHeader.eyebrow`, the Button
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
