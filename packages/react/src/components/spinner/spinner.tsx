'use client';

import type { ComponentPropsWithRef } from 'react';
import type { PropValues, spinnerContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/spinner.js';
import { useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';

export type SpinnerSize = PropValues<typeof spinnerContract, 'size'>;

export interface SpinnerProps extends Omit<ComponentPropsWithRef<'span'>, 'children'> {
  size?: SpinnerSize;
  /** Announced text. Default: the locale's "Loading". */
  label?: string;
}

/** An indeterminate activity indicator announced as a status. */
export function Spinner({ size = 'md', label, className, ...rest }: SpinnerProps) {
  const messages = useMessages();
  return (
    <span
      {...rest}
      role="status"
      aria-label={label ?? messages.loading}
      className={cx(styles.root, className)}
      data-size={size}
    >
      <span className={styles.glyph} />
    </span>
  );
}

/** The spinning ring alone, hidden from assistive technology (the host says it is busy). */
export function SpinnerGlyph({ className }: { className?: string | undefined }) {
  return (
    <span aria-hidden="true" data-spinner="" className={cx(styles.root, className)}>
      <span className={styles.glyph} />
    </span>
  );
}
