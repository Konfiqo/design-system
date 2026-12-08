'use client';

import type { ComponentPropsWithRef } from 'react';
import type { nativeSelectContract, PropValues } from '@konfiqo/foundations';
import { ChevronDown, Icon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/native-select.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';

export type NativeSelectSize = PropValues<typeof nativeSelectContract, 'size'>;

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface NativeSelectProps extends Omit<
  ComponentPropsWithRef<'select'>,
  'size' | 'children' | 'multiple'
> {
  options: readonly SelectOption[];
  /** Shown, unselectable, while the value is empty. */
  placeholder?: string;
  size?: NativeSelectSize;
  invalid?: boolean;
}

/** The platform's own select: best on mobile and for long, simple lists. */
export function NativeSelect({
  options,
  placeholder,
  size = 'md',
  invalid,
  className,
  style,
  id,
  required,
  disabled,
  value,
  defaultValue,
  'aria-describedby': describedBy,
  ...rest
}: NativeSelectProps) {
  const control = useFieldControl({
    id,
    invalid,
    required,
    disabled,
    'aria-describedby': describedBy,
  });
  const initial =
    value === undefined
      ? { defaultValue: defaultValue ?? (placeholder === undefined ? undefined : '') }
      : { value };
  return (
    <div className={cx(styles.root, className)} style={style} data-size={size}>
      <select
        {...rest}
        {...initial}
        id={control.id}
        required={control.required}
        disabled={control.disabled}
        aria-invalid={control['aria-invalid']}
        aria-describedby={control['aria-describedby']}
        className={styles.select}
      >
        {placeholder === undefined ? null : (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon icon={ChevronDown} size="sm" className={styles.chevron} />
    </div>
  );
}
