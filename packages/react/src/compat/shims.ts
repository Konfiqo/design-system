/**
 * Every deprecated name and prop value kept for pages written against the vendored `@konfiqo/ui`
 * (shadcn-style) API. Each renders through the final component and warns once in development.
 * COMPAT.md is generated from this list (`pnpm --filter @konfiqo/react compat:doc`).
 */
export interface CompatShim {
  /** Warning id: `Component.prop=value`, `Component.children` (compound use) or the export name. */
  readonly id: string;
  /** The legacy usage. */
  readonly legacy: string;
  /** What to write instead. */
  readonly replacement: string;
  readonly removeIn: '@konfiqo/react@2.0.0';
  /** Set when the shim is an export of its own. */
  readonly export?: string;
  /** The emitted declaration carrying the `@deprecated` tag (`function X`, `type X` or `interface X`). */
  readonly declaration: string;
}

const REMOVE_IN = '@konfiqo/react@2.0.0' as const;

type Row = Omit<CompatShim, 'removeIn'>;
const row = (r: Row): CompatShim => Object.freeze({ ...r, removeIn: REMOVE_IN });
const part = (name: string, replacement: string): CompatShim =>
  row({ id: name, legacy: name, replacement, export: name, declaration: `function ${name}` });

export const COMPAT_SHIMS: readonly CompatShim[] = Object.freeze([
  row({
    id: 'Button.variant=default',
    legacy: 'Button variant="default"',
    replacement: 'Button variant="primary"',
    declaration: 'type LegacyButtonVariant',
  }),
  row({
    id: 'Button.variant=destructive',
    legacy: 'Button variant="destructive"',
    replacement: 'Button variant="danger"',
    declaration: 'type LegacyButtonVariant',
  }),
  row({
    id: 'Button.size=default',
    legacy: 'Button size="default"',
    replacement: 'Button size="md"',
    declaration: 'type LegacyButtonSize',
  }),
  row({
    id: 'Button.size=icon',
    legacy: 'Button size="icon"',
    replacement: 'IconButton (size "md")',
    declaration: 'type LegacyButtonSize',
  }),
  row({
    id: 'Button.size=icon-sm',
    legacy: 'Button size="icon-sm"',
    replacement: 'IconButton size="sm"',
    declaration: 'type LegacyButtonSize',
  }),
  row({
    id: 'Button.size=icon-lg',
    legacy: 'Button size="icon-lg"',
    replacement: 'IconButton size="lg"',
    declaration: 'type LegacyButtonSize',
  }),
  row({
    id: 'Badge.variant=default',
    legacy: 'Badge variant="default"',
    replacement: 'Badge tone="brand" variant="solid"',
    declaration: 'type LegacyBadgeVariant',
  }),
  row({
    id: 'Badge.variant=secondary',
    legacy: 'Badge variant="secondary"',
    replacement: 'Badge tone="neutral" variant="soft"',
    declaration: 'type LegacyBadgeVariant',
  }),
  row({
    id: 'Badge.variant=destructive',
    legacy: 'Badge variant="destructive"',
    replacement: 'Badge tone="danger" variant="solid"',
    declaration: 'type LegacyBadgeVariant',
  }),
  row({
    id: 'Alert.variant=default',
    legacy: 'Alert variant="default"',
    replacement: 'Alert tone="neutral"',
    declaration: 'type LegacyAlertVariant',
  }),
  row({
    id: 'Alert.variant=destructive',
    legacy: 'Alert variant="destructive"',
    replacement: 'Alert tone="danger"',
    declaration: 'type LegacyAlertVariant',
  }),
  part('AlertTitle', 'the Alert title prop'),
  part('AlertDescription', 'Alert children'),
  row({
    id: 'DropdownMenuItem.variant=destructive',
    legacy: 'DropdownMenuItem variant="destructive"',
    replacement: 'DropdownMenuItem tone="danger"',
    declaration: 'type LegacyDropdownMenuItemVariant',
  }),
  row({
    id: 'CardHeader.children',
    legacy: 'CardHeader with children instead of a title',
    replacement: 'CardHeader title, description and actions props',
    declaration: 'type LegacyCardHeaderProps',
  }),
  part('CardTitle', 'the CardHeader title prop'),
  part('CardDescription', 'the CardHeader description prop'),
  part('CardAction', 'the CardHeader actions prop'),
  part('CardContent', 'CardBody'),
  row({
    id: 'Field.children',
    legacy: 'Field without a label (FieldLabel, FieldDescription, FieldMessage children)',
    replacement: 'Field label, description and error props',
    declaration: 'type LegacyFieldProps',
  }),
  part('FieldLabel', 'the Field label prop'),
  part('FieldDescription', 'the Field description prop'),
  part('FieldMessage', 'the Field error prop'),
  row({
    id: 'Dialog.children',
    legacy: 'Dialog without a title (DialogContent and parts as children)',
    replacement: 'Dialog title, description, trigger, footer, size and dismissible props',
    declaration: 'interface LegacyDialogProps',
  }),
  part('DialogContent', 'Dialog props (size; dismissible instead of showCloseButton)'),
  part('DialogHeader', 'Dialog title and description props'),
  part('DialogTitle', 'the Dialog title prop'),
  part('DialogDescription', 'the Dialog description prop'),
  part('DialogFooter', 'the Dialog footer prop'),
  part('DialogTrigger', 'the Dialog trigger prop'),
  part('DialogClose', 'a footer Button that sets open to false'),
  row({
    id: 'Sheet.children',
    legacy: 'Sheet without a title (SheetContent and parts as children)',
    replacement: 'Sheet title, description, trigger, footer, side, size and dismissible props',
    declaration: 'type LegacySheetProps',
  }),
  part('SheetContent', 'Sheet props (side; dismissible instead of hideCloseButton)'),
  part('SheetHeader', 'Sheet title and description props'),
  part('SheetTitle', 'the Sheet title prop'),
  part('SheetDescription', 'the Sheet description prop'),
  part('SheetFooter', 'the Sheet footer prop'),
  part('Empty', 'EmptyState'),
  part('EmptyIcon', 'the EmptyState icon prop'),
  part('EmptyTitle', 'the EmptyState title prop'),
  part('EmptyDescription', 'the EmptyState description prop'),
  part('EmptyAction', 'the EmptyState action prop'),
  row({
    id: 'Avatar.children',
    legacy: 'Avatar without a name (AvatarImage and AvatarFallback children)',
    replacement: 'Avatar name and src props',
    declaration: 'type LegacyAvatarProps',
  }),
  part('AvatarImage', 'the Avatar src prop'),
  part('AvatarFallback', 'the Avatar name prop (initials)'),
]);
