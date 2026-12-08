'use client';

import type { dialogContract, PropValues } from '@konfiqo/foundations';
import { ModalFrame, type ModalProps } from './modal.js';

export type DialogSize = PropValues<typeof dialogContract, 'size'>;

export interface DialogProps extends ModalProps {
  /** Maximum width. Default `md`. */
  size?: DialogSize;
}

/** A modal window for a focused task or confirmation. */
export function Dialog({ size = 'md', ...props }: DialogProps) {
  return <ModalFrame {...props} kind="dialog" data={{ 'data-size': size }} />;
}
