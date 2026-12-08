'use client';

import type { ComponentPropsWithRef } from 'react';
import type { PropValues, textareaContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/textarea.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';

export type TextareaResize = PropValues<typeof textareaContract, 'resize'>;

export interface TextareaProps extends ComponentPropsWithRef<'textarea'> {
  invalid?: boolean;
  /** Whether the user can resize it. Default `vertical`. */
  resize?: TextareaResize;
}

/** A multi-line text input. */
export function Textarea({
  invalid,
  resize = 'vertical',
  rows = 3,
  className,
  id,
  required,
  disabled,
  'aria-describedby': describedBy,
  ...rest
}: TextareaProps) {
  const control = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    'aria-describedby': describedBy,
  });
  return (
    <textarea
      {...rest}
      rows={rows}
      id={control.id}
      required={control.required}
      disabled={control.disabled}
      aria-invalid={control['aria-invalid']}
      aria-describedby={control['aria-describedby']}
      className={cx(styles.root, className)}
      data-resize={resize}
    />
  );
}
