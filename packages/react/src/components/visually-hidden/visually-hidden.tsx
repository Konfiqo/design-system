import type { ComponentPropsWithRef } from 'react';
import styles from '../../generated/styles/visually-hidden.js';
import { cx } from '../../internal/cx.js';

export type VisuallyHiddenProps = ComponentPropsWithRef<'span'>;

/** Content for assistive technology only. */
export function VisuallyHidden({ className, ...rest }: VisuallyHiddenProps) {
  return <span {...rest} className={cx(styles.root, className)} />;
}
