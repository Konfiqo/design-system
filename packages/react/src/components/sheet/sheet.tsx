'use client';
/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */

import type { PropValues, sheetContract } from '@konfiqo/foundations';
import { warnShim } from '../../internal/warn-deprecated.js';
import { LegacyModalRoot, type LegacyDialogProps } from '../dialog/dialog.js';
import { ModalFrame, type ModalProps } from '../dialog/modal.js';

export type SheetSide = PropValues<typeof sheetContract, 'side'>;
export type SheetSize = PropValues<typeof sheetContract, 'size'>;

export interface SheetProps extends ModalProps {
  /** Edge it slides from. Default `right`. */
  side?: SheetSide;
  /** Width, or height for top/bottom. Default `md`. */
  size?: SheetSize;
}

/**
 * @deprecated Sheet without `title` (a root around SheetContent): use the `title`, `description`,
 * `trigger`, `footer`, `side`, `size` and `dismissible` props. Removed in 2.0.0 (see COMPAT.md).
 */
export type LegacySheetProps = LegacyDialogProps;

/** A modal panel attached to an edge, for details and forms. */
export function Sheet(props: SheetProps | LegacySheetProps) {
  if (props.title === undefined) {
    warnShim('Sheet.children');
    return <LegacyModalRoot {...props} />;
  }
  const { side = 'right', size = 'md', ...rest } = props;
  return <ModalFrame {...rest} kind="sheet" data={{ 'data-side': side, 'data-size': size }} />;
}
