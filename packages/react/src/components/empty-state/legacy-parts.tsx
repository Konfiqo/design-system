import type { ComponentPropsWithRef } from 'react';
import styles from '../../generated/styles/empty-state.js';
import { cx } from '../../internal/cx.js';
import { warnShim } from '../../internal/warn-deprecated.js';

/** @deprecated Use EmptyState. Removed in 2.0.0 (see COMPAT.md). */
export function Empty({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('Empty');
  return <div {...rest} className={cx(styles.root, className)} data-size="md" />;
}

/** @deprecated Use the EmptyState `icon` prop. Removed in 2.0.0 (see COMPAT.md). */
export function EmptyIcon({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('EmptyIcon');
  return <div aria-hidden="true" {...rest} className={cx(styles.legacyIcon, className)} />;
}

/** @deprecated Use the EmptyState `title` prop. Removed in 2.0.0 (see COMPAT.md). */
export function EmptyTitle({ className, ...rest }: ComponentPropsWithRef<'p'>) {
  warnShim('EmptyTitle');
  return <p {...rest} className={cx(styles.title, className)} />;
}

/** @deprecated Use the EmptyState `description` prop. Removed in 2.0.0 (see COMPAT.md). */
export function EmptyDescription({ className, ...rest }: ComponentPropsWithRef<'p'>) {
  warnShim('EmptyDescription');
  return <p {...rest} className={cx(styles.description, className)} />;
}

/** @deprecated Use the EmptyState `action` prop. Removed in 2.0.0 (see COMPAT.md). */
export function EmptyAction({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('EmptyAction');
  return <div {...rest} className={cx(styles.action, className)} />;
}
