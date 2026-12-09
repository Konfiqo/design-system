import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { emptyStateContract, PropValues } from '@konfiqo/foundations';
import { Icon, type LucideIcon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/empty-state.js';
import { cx } from '../../internal/cx.js';

export type EmptyStateSize = PropValues<typeof emptyStateContract, 'size'>;

export interface EmptyStateProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  /** `sm` inside cards and panels. Default `md`. */
  size?: EmptyStateSize;
}

/** Explains an empty list or result and offers the next step. */
export function EmptyState({
  title,
  description,
  icon,
  action,
  size = 'md',
  className,
  ...rest
}: EmptyStateProps) {
  return (
    <div {...rest} className={cx(styles.root, className)} data-size={size}>
      {icon ? (
        <span className={styles.icon}>
          <Icon icon={icon} size={size === 'sm' ? 'md' : 'lg'} />
        </span>
      ) : null}
      <p className={styles.title}>{title}</p>
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
