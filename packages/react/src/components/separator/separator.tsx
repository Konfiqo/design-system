'use client';

import type { ComponentPropsWithRef } from 'react';
import { Separator as SeparatorPrimitive } from 'radix-ui';
import type { PropValues, separatorContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/separator.js';
import { cx } from '../../internal/cx.js';

export type SeparatorOrientation = PropValues<typeof separatorContract, 'orientation'>;

export interface SeparatorProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Direction of the line. Default `horizontal`. */
  orientation?: SeparatorOrientation;
  /** Purely visual (default). Set `false` when it separates meaningful sections. */
  decorative?: boolean;
}

/** A thin line between groups of content. */
export function Separator({
  orientation = 'horizontal',
  decorative = true,
  className,
  ...rest
}: SeparatorProps) {
  return (
    <SeparatorPrimitive.Root
      {...rest}
      orientation={orientation}
      decorative={decorative}
      className={cx(styles.root, className)}
    />
  );
}
