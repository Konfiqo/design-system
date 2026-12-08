# Compatibility shims

<!-- Generated from src/compat/shims.ts by `pnpm --filter @konfiqo/react compat:doc`; do not edit. -->

Pages written against the vendored `@konfiqo/ui` API keep working: each legacy name or prop
value below renders through the final component and logs one development warning naming its
replacement. Nothing is logged when `NODE_ENV` is `production`.

| Legacy | Use instead | Removed in |
| --- | --- | --- |
| `Button variant="default"` | Button variant="primary" | @konfiqo/react@2.0.0 |
| `Button variant="destructive"` | Button variant="danger" | @konfiqo/react@2.0.0 |
| `Button size="default"` | Button size="md" | @konfiqo/react@2.0.0 |
| `Button size="icon"` | IconButton (size "md") | @konfiqo/react@2.0.0 |
| `Button size="icon-sm"` | IconButton size="sm" | @konfiqo/react@2.0.0 |
| `Button size="icon-lg"` | IconButton size="lg" | @konfiqo/react@2.0.0 |
| `Badge variant="default"` | Badge tone="brand" variant="solid" | @konfiqo/react@2.0.0 |
| `Badge variant="secondary"` | Badge tone="neutral" variant="soft" | @konfiqo/react@2.0.0 |
| `Badge variant="destructive"` | Badge tone="danger" variant="solid" | @konfiqo/react@2.0.0 |
| `Alert variant="default"` | Alert tone="neutral" | @konfiqo/react@2.0.0 |
| `Alert variant="destructive"` | Alert tone="danger" | @konfiqo/react@2.0.0 |
| `AlertTitle` | the Alert title prop | @konfiqo/react@2.0.0 |
| `AlertDescription` | Alert children | @konfiqo/react@2.0.0 |
| `DropdownMenuItem variant="destructive"` | DropdownMenuItem tone="danger" | @konfiqo/react@2.0.0 |
| `CardHeader with children instead of a title` | CardHeader title, description and actions props | @konfiqo/react@2.0.0 |
| `CardTitle` | the CardHeader title prop | @konfiqo/react@2.0.0 |
| `CardDescription` | the CardHeader description prop | @konfiqo/react@2.0.0 |
| `CardAction` | the CardHeader actions prop | @konfiqo/react@2.0.0 |
| `CardContent` | CardBody | @konfiqo/react@2.0.0 |
| `Field without a label (FieldLabel, FieldDescription, FieldMessage children)` | Field label, description and error props | @konfiqo/react@2.0.0 |
| `FieldLabel` | the Field label prop | @konfiqo/react@2.0.0 |
| `FieldDescription` | the Field description prop | @konfiqo/react@2.0.0 |
| `FieldMessage` | the Field error prop | @konfiqo/react@2.0.0 |
| `Dialog without a title (DialogContent and parts as children)` | Dialog title, description, trigger, footer, size and dismissible props | @konfiqo/react@2.0.0 |
| `DialogContent` | Dialog props (size; dismissible instead of showCloseButton) | @konfiqo/react@2.0.0 |
| `DialogHeader` | Dialog title and description props | @konfiqo/react@2.0.0 |
| `DialogTitle` | the Dialog title prop | @konfiqo/react@2.0.0 |
| `DialogDescription` | the Dialog description prop | @konfiqo/react@2.0.0 |
| `DialogFooter` | the Dialog footer prop | @konfiqo/react@2.0.0 |
| `DialogTrigger` | the Dialog trigger prop | @konfiqo/react@2.0.0 |
| `DialogClose` | a footer Button that sets open to false | @konfiqo/react@2.0.0 |
| `Sheet without a title (SheetContent and parts as children)` | Sheet title, description, trigger, footer, side, size and dismissible props | @konfiqo/react@2.0.0 |
| `SheetContent` | Sheet props (side; dismissible instead of hideCloseButton) | @konfiqo/react@2.0.0 |
| `SheetHeader` | Sheet title and description props | @konfiqo/react@2.0.0 |
| `SheetTitle` | the Sheet title prop | @konfiqo/react@2.0.0 |
| `SheetDescription` | the Sheet description prop | @konfiqo/react@2.0.0 |
| `SheetFooter` | the Sheet footer prop | @konfiqo/react@2.0.0 |
| `Empty` | EmptyState | @konfiqo/react@2.0.0 |
| `EmptyIcon` | the EmptyState icon prop | @konfiqo/react@2.0.0 |
| `EmptyTitle` | the EmptyState title prop | @konfiqo/react@2.0.0 |
| `EmptyDescription` | the EmptyState description prop | @konfiqo/react@2.0.0 |
| `EmptyAction` | the EmptyState action prop | @konfiqo/react@2.0.0 |
| `Avatar without a name (AvatarImage and AvatarFallback children)` | Avatar name and src props | @konfiqo/react@2.0.0 |
| `AvatarImage` | the Avatar src prop | @konfiqo/react@2.0.0 |
| `AvatarFallback` | the Avatar name prop (initials) | @konfiqo/react@2.0.0 |
