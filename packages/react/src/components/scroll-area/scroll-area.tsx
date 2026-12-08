import type { ComponentPropsWithRef } from 'react';
import type { PropValues, scrollAreaContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/scroll-area.js';
import { cx } from '../../internal/cx.js';

export type ScrollAreaOrientation = PropValues<typeof scrollAreaContract, 'orientation'>;

export interface ScrollAreaProps extends ComponentPropsWithRef<'div'> {
  /** CSS length bounding the height. */
  maxHeight?: string;
  orientation?: ScrollAreaOrientation;
  /** Accessible name; makes the region focusable so keyboard users can scroll it. */
  label?: string;
}

/** A bounded region that scrolls (native scrollbars, styled thin). */
export function ScrollArea({
  maxHeight,
  orientation = 'vertical',
  label,
  className,
  style,
  ...rest
}: ScrollAreaProps) {
  const labelled = label !== undefined;
  return (
    <div
      {...rest}
      role={labelled ? 'region' : undefined}
      aria-label={label}
      tabIndex={labelled ? 0 : undefined}
      className={cx(styles.root, className)}
      data-orientation={orientation}
      style={maxHeight === undefined ? style : { maxBlockSize: maxHeight, ...style }}
    />
  );
}
