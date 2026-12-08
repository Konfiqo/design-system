'use client';

import type { PropValues, sheetContract } from '@konfiqo/foundations';
import { ModalFrame, type ModalProps } from '../dialog/modal.js';

export type SheetSide = PropValues<typeof sheetContract, 'side'>;
export type SheetSize = PropValues<typeof sheetContract, 'size'>;

export interface SheetProps extends ModalProps {
  /** Edge it slides from. Default `right`. */
  side?: SheetSide;
  /** Width, or height for top/bottom. Default `md`. */
  size?: SheetSize;
}

/** A modal panel attached to an edge, for details and forms. */
export function Sheet({ side = 'right', size = 'md', ...props }: SheetProps) {
  return <ModalFrame {...props} kind="sheet" data={{ 'data-side': side, 'data-size': size }} />;
}
