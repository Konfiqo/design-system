'use client';

import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { inputContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/input.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';

export type InputSize = PropValues<typeof inputContract, 'size'>;

export interface InputProps extends Omit<ComponentPropsWithRef<'input'>, 'size'> {
  /** Height from the control-size tokens. Default `md`. */
  size?: InputSize;
  /** Invalid styling and aria-invalid (automatic inside a Field with an error). */
  invalid?: boolean;
  startAdornment?: ReactNode;
  endAdornment?: ReactNode;
}

/** A single-line text input. `className`/`style` style the frame; other props go to the input. */
export function Input({
  size = 'md',
  invalid,
  startAdornment,
  endAdornment,
  className,
  style,
  type = 'text',
  id,
  required,
  disabled,
  'aria-describedby': describedBy,
  ...rest
}: InputProps) {
  const control = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    'aria-describedby': describedBy,
  });
  return (
    <div
      className={cx(styles.root, className)}
      style={style}
      data-size={size}
      data-invalid={control.invalid ? '' : undefined}
      data-disabled={control.disabled ? '' : undefined}
    >
      {startAdornment ? <span className={styles.adornment}>{startAdornment}</span> : null}
      <input
        {...rest}
        type={type}
        id={control.id}
        required={control.required}
        disabled={control.disabled}
        aria-invalid={control['aria-invalid']}
        aria-describedby={control['aria-describedby']}
        className={styles.input}
      />
      {endAdornment ? <span className={styles.adornment}>{endAdornment}</span> : null}
    </div>
  );
}
