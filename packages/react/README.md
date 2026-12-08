# @konfiqo/react

Accessible React 19 components styled with design-token CSS variables. Works with the Next.js App
Router and inside sandboxed iframes.

## Install

```sh
pnpm add @konfiqo/react @konfiqo/tokens
```

`react` and `react-dom` 19 are peer dependencies.

## Styles

Import the component stylesheet once, plus the tokens (or a tenant theme rendered with
`toCss` from `@konfiqo/theme`):

```ts
import '@konfiqo/tokens/css/tokens.css';
import '@konfiqo/react/styles.css';
```

Every rule in `styles.css` is inside the cascade layer `ds`, and class names are readable and
stable (`ds-button-root`). Unlayered CSS always wins over layered CSS, so your own styles override
the components without specificity fights. Next to Tailwind, declare the order once, before any
other CSS, so utilities win over component defaults:

```css
@layer theme, base, ds, components, utilities;
```

Dark mode is the `.dark` class on an ancestor (the tokens CSS defines both modes); components do
not re-render when it changes. The stylesheet has no `@import` and no `url()`, so it can be inlined
into a `<style>` element as is.

## Provider (optional)

```tsx
import { DesignSystemProvider } from '@konfiqo/react';

<DesignSystemProvider locale="en" portalContainer={frameBody}>
  {app}
</DesignSystemProvider>;
```

- `locale`: `tr` (default) or `en`, for built-in strings ("Kapat", "Önceki ay") and date formats.
- `portalContainer`: where Dialog, Sheet, Popover, Tooltip, DropdownMenu and Select render;
  defaults to `document.body`. In a sandboxed iframe pass the iframe's own body.

Without a provider everything works with Turkish strings and `document.body`.

## Components

Layout (Stack, Grid, Separator, VisuallyHidden), typography (Heading, Text, Link), actions
(Button, IconButton, Spinner), forms (Field, Label, Input, Textarea, NativeSelect, Checkbox,
Switch, RadioGroup, Select), display (Card, Badge, Alert, Avatar, Skeleton, Progress, EmptyState,
Table), disclosure and overlays (Tabs, ScrollArea, Tooltip, Popover, DropdownMenu, Dialog, Sheet),
dates (Calendar, DatePicker, DateRangePicker) and the app shell (AppShell, Sidebar, TopBar,
Breadcrumbs, Page). Composite components take props (`<Dialog title="…">`, `<Field label="…">`);
parts are used only where composition is the point (Tabs, Popover, DropdownMenu, Table).

Dates cross component boundaries as date-only ISO strings (`'2026-03-29'`), never `Date` objects,
so a value never shifts with the time zone.

Every component, its props and their allowed values are listed in `@konfiqo/foundations`
contracts and in `@konfiqo/react/manifest.json`, together with the tokens each one reads.

## Server and client components

Components that use hooks or Radix start with `'use client'`; the rest (Stack, Text, Card,
Badge, Table, Page, …) render on the server. Import everything from `@konfiqo/react` in either
kind of component.

## Sandbox

The package is ESM with no CSS imports in JavaScript: bundle it with esbuild (or any bundler)
and inline `styles.css`. Pass the iframe's body as `portalContainer` so overlays stay inside the
frame.

## Migrating from `@konfiqo/ui`

Every name and prop value existing pages use from the vendored `@konfiqo/ui` still works and logs
one development warning naming its replacement. [`COMPAT.md`](COMPAT.md) lists them; they are
removed in 2.0.0.
