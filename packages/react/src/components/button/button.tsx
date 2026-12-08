'use client';

import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { Slot } from 'radix-ui';
import type { buttonContract, PropValues } from '@konfiqo/foundations';
import { Icon, type LucideIcon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/button.js';
import { cx } from '../../internal/cx.js';
import { SpinnerGlyph } from '../spinner/spinner.js';

type C = typeof buttonContract;
export type ButtonVariant = PropValues<C, 'variant'>;
export type ButtonSize = PropValues<C, 'size'>;

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /** Emphasis; `danger` for destructive actions. Default `primary`. */
  variant?: ButtonVariant;
  /** Height from the control-size tokens. Default `md`. */
  size?: ButtonSize;
  /** Shows a spinner, keeps the width, stays focusable and blocks activation. */
  loading?: boolean;
  startIcon?: LucideIcon;
  endIcon?: LucideIcon;
  fullWidth?: boolean;
  /** Style the child element (e.g. a link) as a button. */
  asChild?: boolean;
}

/** Triggers an action. Never submits a form unless `type="submit"`. */
export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  startIcon,
  endIcon,
  fullWidth = false,
  asChild = false,
  type = 'button',
  className,
  onClick,
  children,
  ...rest
}: ButtonProps) {
  const shared = {
    className: cx(styles.root, className),
    'data-variant': variant,
    'data-size': size,
    'data-full-width': fullWidth ? '' : undefined,
    'data-loading': loading ? '' : undefined,
  };
  const start = startIcon ? <Icon icon={startIcon} size="sm" className={styles.icon} /> : null;
  const end = endIcon ? <Icon icon={endIcon} size="sm" className={styles.icon} /> : null;

  if (asChild) {
    return (
      <Slot.Root {...rest} {...shared} onClick={onClick}>
        {start}
        <Slot.Slottable>{children}</Slot.Slottable>
        {end}
      </Slot.Root>
    );
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      {...rest}
      {...shared}
      type={type}
      aria-busy={loading || undefined}
      aria-disabled={loading ? true : rest['aria-disabled']}
      onClick={handleClick}
    >
      {start}
      <span className={styles.label}>{children}</span>
      {end}
      {loading ? <SpinnerGlyph className={styles.spinner} /> : null}
    </button>
  );
}
