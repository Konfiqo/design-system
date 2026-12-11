# @konfiqo/react

## 1.2.0

### Minor Changes

- 9e46d7c: `LayerHost` takes an optional `onRevoke(listener)`. When the host takes the screen back on its own (a sandbox frame's close button), the open dialog, sheet, popover, select, menu or date picker closes through its `onOpenChange(false)`, and the provider releases nothing. The custom-code sandbox already passes a host with `onRevoke`.

### Patch Changes

- @konfiqo/foundations@1.2.0
  - @konfiqo/icons-react@1.2.0
  - @konfiqo/tokens@1.2.0

## 1.1.1

### Patch Changes

- 3a9c358: A sidebar that starts collapsed (a persisted preference, `collapsed` or `defaultCollapsed`) is painted at the rail width from the first frame instead of animating there from full width on every load. The sidebar sets its own width and the `AppShell` column follows it.
- b67a8bc: Sidebar text (the header, section titles and the hover colour of items) follows the sidebar's own foreground instead of the page's text colours. Presets that paint the sidebar dark on a light page (midnight-ocean, corporate-blue) showed the header in the sidebar's own background colour, so it could not be seen.
- @konfiqo/foundations@1.1.1
  - @konfiqo/icons-react@1.1.1
  - @konfiqo/tokens@1.1.1

## 1.1.0

### Minor Changes

- 136a8df: `TableHead` and `TableCell` take `fit`. A `fit` head shrinks its column to the widest cell, so the table's spare width goes to the other columns instead of being shared by every column; a `fit` cell keeps its text on one line. Use it for short values such as ranks, codes, amounts, statuses and dates.

### Patch Changes

- @konfiqo/foundations@1.1.0
  - @konfiqo/icons-react@1.1.0
  - @konfiqo/tokens@1.1.0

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

- 2d2b8d2: M3: `@konfiqo/react` — 42 accessible components (layout, typography, actions, forms, display, overlays, dates, app shell) with props-first APIs, one `styles.css` in the cascade layer `ds`, a component manifest and an optional `DesignSystemProvider` (locale, portal container). The names and prop values of the vendored `@konfiqo/ui` keep working as deprecated shims that warn once in development; `COMPAT.md` lists their replacements, and they are removed in 2.0.0.

  `@konfiqo/foundations` adds the component contracts (`CONTRACTS`, `defineContract`, `PropValues`) and scales. `@konfiqo/icons-react` adds `Icon`, which sizes Lucide icons with tokens and is decorative unless labelled. `@konfiqo/tokens` adds `color.overlay.scrim` and the `size.shell.*` tokens.

- 5fa212f: `SidebarGroup`: a collapsible group of sidebar items, nestable to any depth. An expanded group
  that holds the current page is marked as the trail (`data-trail`), lighter than the page itself;
  in the collapsed icon strip it keeps the strong mark. In a collapsed sidebar a top-level group opens its items in a flyout, where nested groups
  are titled sections. Nested items and nested group triggers carry their full label as a title. `AppShell`'s `topBar` is now
  optional; without it the top-bar height variable is 0. `useIsMobile` is exported: the shell's own
  breakpoint, for apps that render around the shell.
- c9c2c18: `DesignSystemProvider` takes an optional `layerHost` (`LayerHost`: `acquire(): Promise<boolean>`,
  `release(): void`). With one, Dialog, Sheet, Popover, Select, DropdownMenu, DatePicker and
  DateRangePicker stay closed until `acquire()` resolves `true`; on `false` they stay closed and
  report `onOpenChange(false)`. The provider keeps one hold for all its layers: nested layers open
  at once, and `release()` is called once the last layer has closed and left the screen. Tooltips
  do not ask. Without a `layerHost` nothing changes.

### Patch Changes

- Updated dependencies [7bca443]
- Updated dependencies [7bca443]
- Updated dependencies [7bca443]
- Updated dependencies [fbed8b2]
- Updated dependencies [2d2b8d2]
- Updated dependencies [5fa212f]
- Updated dependencies [990a437]
  - @konfiqo/tokens@1.0.0
  - @konfiqo/foundations@1.0.0
  - @konfiqo/icons-react@1.0.0
