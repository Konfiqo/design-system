import type { ComponentPropsWithRef } from 'react';
import type { badgeContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/badge.js';
import { cx } from '../../internal/cx.js';

export type BadgeTone = PropValues<typeof badgeContract, 'tone'>;
export type BadgeVariant = PropValues<typeof badgeContract, 'variant'>;

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** Meaning color. Default `neutral`. */
  tone?: BadgeTone;
  /** Emphasis. Default `soft`. */
  variant?: BadgeVariant;
}

/** A short status or category label. */
export function Badge({ tone = 'neutral', variant = 'soft', className, ...rest }: BadgeProps) {
  return (
    <span
      {...rest}
      className={cx(styles.root, className)}
      data-tone={tone}
      data-variant={variant}
    />
  );
}
