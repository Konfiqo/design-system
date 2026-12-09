'use client';
/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */

import type { ReactNode } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import type { dialogContract, PropValues } from '@konfiqo/foundations';
import { useGatedOpen } from '../../internal/layer-gate.js';
import { warnShim } from '../../internal/warn-deprecated.js';
import { ModalFrame, type ModalProps } from './modal.js';

export type DialogSize = PropValues<typeof dialogContract, 'size'>;

export interface DialogProps extends ModalProps {
  /** Maximum width. Default `md`. */
  size?: DialogSize;
}

/**
 * @deprecated Dialog without `title` (a root around DialogTrigger and DialogContent): use the
 * `title`, `description`, `trigger`, `footer`, `size` and `dismissible` props. Removed in 2.0.0
 * (see COMPAT.md).
 */
export interface LegacyDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  modal?: boolean;
  title?: undefined;
  children?: ReactNode;
}

/** Radix Dialog root with only the props the caller set (exactOptionalPropertyTypes), gated. */
export function LegacyModalRoot({
  open,
  defaultOpen,
  onOpenChange,
  modal,
  children,
}: Omit<LegacyDialogProps, 'title'>) {
  const state = useGatedOpen({ open, defaultOpen, onOpenChange });
  return (
    <DialogPrimitive.Root {...state} {...(modal === undefined ? {} : { modal })}>
      {children}
    </DialogPrimitive.Root>
  );
}

/** A modal window for a focused task or confirmation. */
export function Dialog(props: DialogProps | LegacyDialogProps) {
  if (props.title === undefined) {
    warnShim('Dialog.children');
    return <LegacyModalRoot {...props} />;
  }
  const { size = 'md', ...rest } = props;
  return <ModalFrame {...rest} kind="dialog" data={{ 'data-size': size }} />;
}
