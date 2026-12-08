import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { alertContract, PropValues } from '@konfiqo/foundations';
import {
  CircleAlert,
  CircleCheck,
  Icon,
  Info,
  TriangleAlert,
  type LucideIcon,
} from '@konfiqo/icons-react';
import styles from '../../generated/styles/alert.js';
import { cx } from '../../internal/cx.js';

export type AlertTone = PropValues<typeof alertContract, 'tone'>;

const ICONS: Record<AlertTone, LucideIcon> = {
  info: Info,
  neutral: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
};

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'role'> {
  /** Meaning; `danger` and `warning` are announced immediately. Default `info`. */
  tone?: AlertTone;
  title?: ReactNode;
  action?: ReactNode;
}

/** An inline message about the page or a section. */
export function Alert({ tone = 'info', title, action, className, children, ...rest }: AlertProps) {
  const urgent = tone === 'danger' || tone === 'warning';
  return (
    <div
      {...rest}
      role={urgent ? 'alert' : 'status'}
      className={cx(styles.root, className)}
      data-tone={tone}
    >
      <Icon icon={ICONS[tone]} size="sm" className={styles.icon} />
      <div className={styles.content}>
        {title ? <p className={styles.title}>{title}</p> : null}
        {children}
      </div>
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}
