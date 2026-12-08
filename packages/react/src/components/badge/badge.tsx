/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */
import type { ComponentPropsWithRef } from 'react';
import type { badgeContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/badge.js';
import { cx } from '../../internal/cx.js';
import { warnShim } from '../../internal/warn-deprecated.js';

export type BadgeTone = PropValues<typeof badgeContract, 'tone'>;
export type BadgeVariant = PropValues<typeof badgeContract, 'variant'>;

/**
 * @deprecated `default` → tone brand + solid, `secondary` → neutral + soft, `destructive` → danger +
 * solid. Removed in 2.0.0 (see COMPAT.md).
 */
export type LegacyBadgeVariant = 'default' | 'secondary' | 'destructive';

export interface BadgeProps extends ComponentPropsWithRef<'span'> {
  /** Meaning color. Default `neutral`. */
  tone?: BadgeTone;
  /** Emphasis. Default `soft`. */
  variant?: BadgeVariant | LegacyBadgeVariant;
}

const LEGACY: Record<LegacyBadgeVariant, [BadgeTone, BadgeVariant]> = {
  default: ['brand', 'solid'],
  secondary: ['neutral', 'soft'],
  destructive: ['danger', 'solid'],
};

/** A short status or category label. */
export function Badge({
  tone: toneProp = 'neutral',
  variant: variantProp = 'soft',
  className,
  ...rest
}: BadgeProps) {
  let tone = toneProp;
  let variant = variantProp as BadgeVariant;
  if (variantProp in LEGACY) {
    warnShim(`Badge.variant=${variantProp}`);
    [tone, variant] = LEGACY[variantProp as LegacyBadgeVariant];
  }
  return (
    <span
      {...rest}
      className={cx(styles.root, className)}
      data-tone={tone}
      data-variant={variant}
    />
  );
}
