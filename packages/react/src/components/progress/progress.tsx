'use client';

import type { ComponentPropsWithRef } from 'react';
import { Progress as ProgressPrimitive } from 'radix-ui';
import type { progressContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/progress.js';
import { cx } from '../../internal/cx.js';

export type ProgressTone = PropValues<typeof progressContract, 'tone'>;

export interface ProgressProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Current value; omit for indeterminate. Clamped to 0..max. */
  value?: number;
  max?: number;
  /** Accessible name. */
  label: string;
  tone?: ProgressTone;
}

/** A progress bar; indeterminate without a value. */
export function Progress({
  value,
  max = 100,
  label,
  tone = 'brand',
  className,
  ...rest
}: ProgressProps) {
  const clamped = value === undefined ? null : Math.min(max, Math.max(0, value));
  const ratio = clamped === null ? 0 : clamped / max;
  return (
    <ProgressPrimitive.Root
      {...rest}
      value={clamped}
      max={max}
      aria-label={label}
      className={cx(styles.root, className)}
      data-tone={tone}
    >
      <ProgressPrimitive.Indicator
        className={styles.bar}
        style={clamped === null ? undefined : { transform: `scaleX(${String(ratio)})` }}
      />
    </ProgressPrimitive.Root>
  );
}
