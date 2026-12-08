'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Switch as SwitchPrimitive } from 'radix-ui';
import type { PropValues, switchContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/switch.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';

export type SwitchSize = PropValues<typeof switchContract, 'size'>;

export interface SwitchProps extends Omit<
  ComponentPropsWithRef<typeof SwitchPrimitive.Root>,
  'asChild'
> {
  /** Clickable label (omit inside a Field). */
  label?: ReactNode;
  size?: SwitchSize;
}

/** An on/off toggle that takes effect immediately. */
export function Switch({
  label,
  size = 'md',
  id,
  required,
  disabled,
  className,
  style,
  'aria-describedby': describedBy,
  ...rest
}: SwitchProps) {
  const generated = useId();
  const control = useFieldControl({
    id: id ?? (label === undefined ? undefined : `${generated}-control`),
    required,
    disabled,
    'aria-describedby': describedBy,
  });
  const track = (
    <SwitchPrimitive.Root
      {...rest}
      id={control.id}
      required={control.required}
      disabled={control.disabled}
      aria-describedby={control['aria-describedby']}
      data-size={size}
      className={cx(styles.track, label === undefined ? className : undefined)}
      style={label === undefined ? style : undefined}
    >
      <SwitchPrimitive.Thumb className={styles.thumb} />
    </SwitchPrimitive.Root>
  );
  if (label === undefined) return track;
  return (
    <div className={cx(styles.root, className)} style={style}>
      {track}
      <label htmlFor={control.id} className={styles.label}>
        {label}
      </label>
    </div>
  );
}
