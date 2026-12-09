'use client';
/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */

import type { ComponentPropsWithRef } from 'react';
import { DropdownMenu as MenuPrimitive } from 'radix-ui';
import type { dropdownMenuContract, PropValues } from '@konfiqo/foundations';
import { Check, Icon, type LucideIcon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/dropdown-menu.js';
import { usePortalContainer } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { LayerPresence, useGatedOpen } from '../../internal/layer-gate.js';
import { warnShim } from '../../internal/warn-deprecated.js';

export type DropdownMenuItemTone = PropValues<typeof dropdownMenuContract, 'tone'>;

export type DropdownMenuProps = MenuPrimitive.DropdownMenuProps;

/** A menu of actions opened from a trigger. */
export function DropdownMenu({ open, defaultOpen, onOpenChange, ...rest }: DropdownMenuProps) {
  const state = useGatedOpen({ open, defaultOpen, onOpenChange });
  return <MenuPrimitive.Root {...rest} {...state} />;
}

export function DropdownMenuTrigger(props: ComponentPropsWithRef<typeof MenuPrimitive.Trigger>) {
  return <MenuPrimitive.Trigger {...props} />;
}

export function DropdownMenuContent({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<typeof MenuPrimitive.Content>) {
  const container = usePortalContainer();
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Content
        sideOffset={4}
        align="start"
        collisionPadding={8}
        {...rest}
        className={cx(styles.content, className)}
      >
        {children}
        <LayerPresence />
      </MenuPrimitive.Content>
    </MenuPrimitive.Portal>
  );
}

/** @deprecated `destructive` → `tone="danger"`. Removed in 2.0.0 (see COMPAT.md). */
export type LegacyDropdownMenuItemVariant = 'destructive';

export interface DropdownMenuItemProps extends ComponentPropsWithRef<typeof MenuPrimitive.Item> {
  /** @deprecated Use `tone="danger"`. */
  variant?: LegacyDropdownMenuItemVariant;
  /** Default `default`. */
  tone?: DropdownMenuItemTone;
  startIcon?: LucideIcon;
  /** Keyboard hint, display only. */
  shortcut?: string;
}

export function DropdownMenuItem({
  variant,
  tone: toneProp = 'default',
  startIcon,
  shortcut,
  className,
  children,
  ...rest
}: DropdownMenuItemProps) {
  let tone = toneProp;
  if (variant === 'destructive') {
    warnShim('DropdownMenuItem.variant=destructive');
    tone = 'danger';
  }
  return (
    <MenuPrimitive.Item {...rest} className={cx(styles.item, className)} data-tone={tone}>
      {startIcon ? <Icon icon={startIcon} size="sm" /> : null}
      <span className={styles.text}>{children}</span>
      {shortcut ? (
        <span className={styles.shortcut} aria-hidden="true">
          {shortcut}
        </span>
      ) : null}
    </MenuPrimitive.Item>
  );
}

export function DropdownMenuCheckboxItem({
  className,
  children,
  ...rest
}: ComponentPropsWithRef<typeof MenuPrimitive.CheckboxItem>) {
  return (
    <MenuPrimitive.CheckboxItem {...rest} className={cx(styles.item, className)}>
      <span className={styles.indicatorSlot}>
        <MenuPrimitive.ItemIndicator>
          <Icon icon={Check} size="sm" />
        </MenuPrimitive.ItemIndicator>
      </span>
      <span className={styles.text}>{children}</span>
    </MenuPrimitive.CheckboxItem>
  );
}

export function DropdownMenuLabel({
  className,
  ...rest
}: ComponentPropsWithRef<typeof MenuPrimitive.Label>) {
  return <MenuPrimitive.Label {...rest} className={cx(styles.label, className)} />;
}

export function DropdownMenuSeparator({
  className,
  ...rest
}: ComponentPropsWithRef<typeof MenuPrimitive.Separator>) {
  return <MenuPrimitive.Separator {...rest} className={cx(styles.separator, className)} />;
}
