import type { ComponentPropsWithRef } from 'react';
import styles from '../../generated/styles/label.js';
import { cx } from '../../internal/cx.js';

export interface LabelProps extends ComponentPropsWithRef<'label'> {
  /** Shows the required marker (the control's own `required` is what assistive technology reads). */
  required?: boolean;
}

/** A label for a control outside Field. */
export function Label({ required = false, className, children, ...rest }: LabelProps) {
  return (
    <label {...rest} className={cx(styles.root, className)}>
      {children}
      {required ? (
        <span data-required-marker="" aria-hidden="true" className={styles.marker}>
          *
        </span>
      ) : null}
    </label>
  );
}
