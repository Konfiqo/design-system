'use client';
/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */

import type { ComponentPropsWithRef } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { X } from '@konfiqo/icons-react';
import styles from '../../generated/styles/modal.js';
import { usePortalContainer, useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { LayerPresence } from '../../internal/layer-gate.js';
import { warnShim } from '../../internal/warn-deprecated.js';
import { IconButton } from '../icon-button/icon-button.js';
import { useReturnFocus } from './modal.js';
import type { SheetSide, SheetSize } from '../sheet/sheet.js';
import type { DialogSize } from './dialog.js';

type ContentProps = ComponentPropsWithRef<typeof DialogPrimitive.Content>;

function LegacyContent({
  kind,
  closeButton,
  data,
  className,
  children,
  onOpenAutoFocus,
  onCloseAutoFocus,
  ...rest
}: ContentProps & {
  kind: 'dialog' | 'sheet';
  closeButton: boolean;
  data: Record<`data-${string}`, string>;
}) {
  const container = usePortalContainer();
  const messages = useMessages();
  const returnFocus = useReturnFocus(onOpenAutoFocus, onCloseAutoFocus);
  return (
    <DialogPrimitive.Portal container={container}>
      <DialogPrimitive.Overlay className={styles.overlay} />
      <DialogPrimitive.Content
        aria-modal="true"
        {...rest}
        {...returnFocus}
        {...data}
        className={cx(styles.content, styles[kind], styles.legacy, className)}
      >
        {children}
        {closeButton ? (
          <DialogPrimitive.Close asChild>
            <IconButton
              icon={X}
              label={messages.close}
              variant="ghost"
              size="sm"
              className={styles.legacyClose}
            />
          </DialogPrimitive.Close>
        ) : null}
        <LayerPresence />
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export interface DialogContentProps extends ContentProps {
  /** @deprecated Use the Dialog `dismissible` prop. */
  showCloseButton?: boolean;
  size?: DialogSize;
}

/** @deprecated Use the Dialog props. Removed in 2.0.0 (see COMPAT.md). */
export function DialogContent({
  showCloseButton = true,
  size = 'md',
  ...rest
}: DialogContentProps) {
  warnShim('DialogContent');
  return (
    <LegacyContent
      {...rest}
      kind="dialog"
      closeButton={showCloseButton}
      data={{ 'data-size': size }}
    />
  );
}

export interface SheetContentProps extends ContentProps {
  side?: SheetSide;
  size?: SheetSize;
  /** @deprecated Use the Sheet `dismissible` prop. */
  hideCloseButton?: boolean;
}

/** @deprecated Use the Sheet props. Removed in 2.0.0 (see COMPAT.md). */
export function SheetContent({
  side = 'right',
  size = 'md',
  hideCloseButton = false,
  ...rest
}: SheetContentProps) {
  warnShim('SheetContent');
  return (
    <LegacyContent
      {...rest}
      kind="sheet"
      closeButton={!hideCloseButton}
      data={{ 'data-side': side, 'data-size': size }}
    />
  );
}

/** @deprecated Use the Dialog `title` and `description` props. Removed in 2.0.0 (see COMPAT.md). */
export function DialogHeader({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('DialogHeader');
  return <div {...rest} className={cx(styles.legacyHeader, className)} />;
}

/** @deprecated Use the Dialog `footer` prop. Removed in 2.0.0 (see COMPAT.md). */
export function DialogFooter({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('DialogFooter');
  return <div {...rest} className={cx(styles.legacyFooter, className)} />;
}

/** @deprecated Use the Dialog `title` prop. Removed in 2.0.0 (see COMPAT.md). */
export function DialogTitle({
  className,
  ...rest
}: ComponentPropsWithRef<typeof DialogPrimitive.Title>) {
  warnShim('DialogTitle');
  return <DialogPrimitive.Title {...rest} className={cx(styles.title, className)} />;
}

/** @deprecated Use the Dialog `description` prop. Removed in 2.0.0 (see COMPAT.md). */
export function DialogDescription({
  className,
  ...rest
}: ComponentPropsWithRef<typeof DialogPrimitive.Description>) {
  warnShim('DialogDescription');
  return <DialogPrimitive.Description {...rest} className={cx(styles.description, className)} />;
}

/** @deprecated Use the Sheet `title` and `description` props. Removed in 2.0.0 (see COMPAT.md). */
export function SheetHeader({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('SheetHeader');
  return <div {...rest} className={cx(styles.legacyHeader, className)} />;
}

/** @deprecated Use the Sheet `footer` prop. Removed in 2.0.0 (see COMPAT.md). */
export function SheetFooter({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('SheetFooter');
  return <div {...rest} className={cx(styles.legacyFooter, className)} />;
}

/** @deprecated Use the Sheet `title` prop. Removed in 2.0.0 (see COMPAT.md). */
export function SheetTitle({
  className,
  ...rest
}: ComponentPropsWithRef<typeof DialogPrimitive.Title>) {
  warnShim('SheetTitle');
  return <DialogPrimitive.Title {...rest} className={cx(styles.title, className)} />;
}

/** @deprecated Use the Sheet `description` prop. Removed in 2.0.0 (see COMPAT.md). */
export function SheetDescription({
  className,
  ...rest
}: ComponentPropsWithRef<typeof DialogPrimitive.Description>) {
  warnShim('SheetDescription');
  return <DialogPrimitive.Description {...rest} className={cx(styles.description, className)} />;
}

/** @deprecated Use the Dialog `trigger` prop. Removed in 2.0.0 (see COMPAT.md). */
export function DialogTrigger(props: ComponentPropsWithRef<typeof DialogPrimitive.Trigger>) {
  warnShim('DialogTrigger');
  return <DialogPrimitive.Trigger {...props} />;
}

/** @deprecated Close by setting `open` to false from a footer Button. Removed in 2.0.0 (see COMPAT.md). */
export function DialogClose(props: ComponentPropsWithRef<typeof DialogPrimitive.Close>) {
  warnShim('DialogClose');
  return <DialogPrimitive.Close {...props} />;
}
