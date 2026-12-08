import type { ComponentPropsWithRef } from 'react';
import type { PropValues, skeletonContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/skeleton.js';
import { cx } from '../../internal/cx.js';

export type SkeletonShape = PropValues<typeof skeletonContract, 'shape'>;

export interface SkeletonProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  shape?: SkeletonShape;
  /** CSS length. */
  width?: string;
  /** CSS length. */
  height?: string;
}

/** A placeholder shape shown while content loads; hidden from assistive technology. */
export function Skeleton({
  shape = 'rect',
  width,
  height,
  className,
  style,
  ...rest
}: SkeletonProps) {
  return (
    <div
      {...rest}
      aria-hidden="true"
      className={cx(styles.root, className)}
      data-shape={shape}
      style={{ inlineSize: width, blockSize: height, ...style }}
    />
  );
}
