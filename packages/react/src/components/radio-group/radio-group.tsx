'use client';

import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import type { PropValues, radioGroupContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/radio-group.js';
import { cx } from '../../internal/cx.js';
import { useFieldControl } from '../../internal/field-context.js';

export type RadioGroupOrientation = PropValues<typeof radioGroupContract, 'orientation'>;

export interface RadioOption {
  value: string;
  label: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps extends Omit<
  ComponentPropsWithRef<typeof RadioGroupPrimitive.Root>,
  'children' | 'orientation' | 'asChild'
> {
  options: readonly RadioOption[];
  /** Layout and arrow-key axis. Default `vertical`. */
  orientation?: RadioGroupOrientation;
}

/** Pick exactly one of a few visible options. Name it with aria-label or a Field. */
export function RadioGroup({
  options,
  orientation = 'vertical',
  required,
  disabled,
  className,
  'aria-describedby': describedBy,
  'aria-labelledby': labelledBy,
  ...rest
}: RadioGroupProps) {
  const generated = useId();
  const control = useFieldControl({ required, disabled, 'aria-describedby': describedBy });
  return (
    <RadioGroupPrimitive.Root
      {...rest}
      orientation={orientation}
      required={control.required}
      disabled={control.disabled}
      aria-orientation={orientation}
      aria-labelledby={labelledBy ?? (rest['aria-label'] ? undefined : control.labelId)}
      aria-describedby={control['aria-describedby']}
      aria-invalid={control['aria-invalid']}
      data-orientation={orientation}
      className={cx(styles.root, className)}
    >
      {options.map((option, index) => {
        const id = `${generated}-${String(index)}`;
        return (
          <div key={option.value} className={styles.item}>
            <RadioGroupPrimitive.Item
              id={id}
              value={option.value}
              disabled={option.disabled}
              aria-describedby={option.description ? `${id}-description` : undefined}
              className={styles.radio}
            >
              <RadioGroupPrimitive.Indicator className={styles.dot} />
            </RadioGroupPrimitive.Item>
            <span className={styles.text}>
              <label htmlFor={id} className={styles.label}>
                {option.label}
              </label>
              {option.description ? (
                <span id={`${id}-description`} className={styles.description}>
                  {option.description}
                </span>
              ) : null}
            </span>
          </div>
        );
      })}
    </RadioGroupPrimitive.Root>
  );
}
