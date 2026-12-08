/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */
import { Children, isValidElement, type ComponentPropsWithRef, type ReactNode } from 'react';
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
import { warnShim } from '../../internal/warn-deprecated.js';

export type AlertTone = PropValues<typeof alertContract, 'tone'>;

/** @deprecated `default` → `tone="neutral"`, `destructive` → `tone="danger"`. Removed in 2.0.0 (see COMPAT.md). */
export type LegacyAlertVariant = 'default' | 'destructive';

const ICONS: Record<AlertTone, LucideIcon> = {
  info: Info,
  neutral: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
};

const LEGACY_TONES: Record<LegacyAlertVariant, AlertTone> = {
  default: 'neutral',
  destructive: 'danger',
};

export interface AlertProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'role'> {
  /** Meaning; `danger` and `warning` are announced immediately. Default `info`. */
  tone?: AlertTone;
  title?: ReactNode;
  action?: ReactNode;
  /** @deprecated Use `tone`. */
  variant?: LegacyAlertVariant;
}

/** An inline message about the page or a section. */
export function Alert({
  tone: toneProp,
  variant,
  title,
  action,
  className,
  children,
  ...rest
}: AlertProps) {
  let tone = toneProp ?? 'info';
  const legacyVariant = variant != null && variant in LEGACY_TONES;
  if (legacyVariant) {
    warnShim(`Alert.variant=${variant}`);
    tone = toneProp ?? LEGACY_TONES[variant];
  }
  const urgent = tone === 'danger' || tone === 'warning';
  // Legacy markup brings its own icon and AlertTitle/AlertDescription: lay those out as given.
  const legacy =
    legacyVariant ||
    Children.toArray(children).some(
      (c) => isValidElement(c) && (c.type === AlertTitle || c.type === AlertDescription),
    );
  if (legacy) {
    return (
      <div
        {...rest}
        role={urgent ? 'alert' : 'status'}
        className={cx(styles.root, className)}
        data-tone={tone}
        data-legacy=""
      >
        {children}
      </div>
    );
  }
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

/** @deprecated Use the Alert `title` prop. Removed in 2.0.0 (see COMPAT.md). */
export function AlertTitle({ className, ...rest }: ComponentPropsWithRef<'p'>) {
  warnShim('AlertTitle');
  return <p {...rest} className={cx(styles.title, className)} />;
}

/** @deprecated Put the text in Alert's children. Removed in 2.0.0 (see COMPAT.md). */
export function AlertDescription({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  warnShim('AlertDescription');
  return <div {...rest} className={cx(styles.legacyDescription, className)} />;
}
