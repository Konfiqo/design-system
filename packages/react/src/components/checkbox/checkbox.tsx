'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { Checkbox as CheckboxPrimitive } from 'radix-ui';
import { Check, Icon, Minus } from '@konfiqo/icons-react';
import styles from '../../generated/styles/checkbox.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';

export type CheckedState = boolean | 'indeterminate';

export interface CheckboxProps extends Omit<
  ComponentPropsWithRef<typeof CheckboxPrimitive.Root>,
  'checked' | 'defaultChecked' | 'onCheckedChange' | 'asChild'
> {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  onCheckedChange?: (checked: CheckedState) => void;
  /** Clickable label (omit inside a Field, which labels it). */
  label?: ReactNode;
  description?: ReactNode;
  invalid?: boolean;
}

/** A checkbox with an optional label; supports an indeterminate state. */
export function Checkbox({
  label,
  description,
  invalid,
  id,
  required,
  disabled,
  className,
  style,
  'aria-describedby': describedBy,
  ...rest
}: CheckboxProps) {
  const generated = useId();
  const standalone = label !== undefined || description !== undefined;
  const control = useFieldControl({
    id: id ?? (standalone ? `${generated}-control` : undefined),
    invalid,
    required,
    disabled,
    'aria-describedby': describedBy,
  });
  const descriptionId = description ? `${generated}-description` : undefined;
  const box = (
    <CheckboxPrimitive.Root
      {...rest}
      id={control.id}
      required={control.required}
      disabled={control.disabled}
      aria-invalid={control['aria-invalid']}
      aria-describedby={
        [control['aria-describedby'], descriptionId].filter(Boolean).join(' ') || undefined
      }
      className={cx(styles.box, standalone ? undefined : className)}
      style={standalone ? undefined : style}
    >
      <CheckboxPrimitive.Indicator className={styles.indicator}>
        <Icon icon={Check} className={styles.check} strokeWidth={3} />
        <Icon icon={Minus} className={styles.minus} strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
  if (!standalone) return box;
  return (
    <div className={cx(styles.root, className)} style={style}>
      {box}
      <div className={styles.text}>
        {label === undefined ? null : (
          <label htmlFor={control.id} className={styles.label}>
            {label}
          </label>
        )}
        {description ? (
          <span id={descriptionId} className={styles.description}>
            {description}
          </span>
        ) : null}
      </div>
    </div>
  );
}
