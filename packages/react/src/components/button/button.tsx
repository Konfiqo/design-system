'use client';
/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */

import type { ComponentPropsWithRef, MouseEvent } from 'react';
import { Slot } from 'radix-ui';
import type { buttonContract, PropValues } from '@konfiqo/foundations';
import { Icon, type LucideIcon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/button.js';
import iconButtonStyles from '../../generated/styles/icon-button.js';
import { cx } from '../../internal/cx.js';
import { warnShim } from '../../internal/warn-deprecated.js';
import { SpinnerGlyph } from '../spinner/spinner.js';

type C = typeof buttonContract;
export type ButtonVariant = PropValues<C, 'variant'>;
export type ButtonSize = PropValues<C, 'size'>;

/**
 * @deprecated `default` → `primary`, `destructive` → `danger`. Removed in 2.0.0 (see COMPAT.md).
 */
export type LegacyButtonVariant = 'default' | 'destructive';
/**
 * @deprecated `default` → `md`; `icon`, `icon-sm`, `icon-lg` → `IconButton`. Removed in 2.0.0.
 */
export type LegacyButtonSize = 'default' | 'icon' | 'icon-sm' | 'icon-lg';

export interface ButtonProps extends ComponentPropsWithRef<'button'> {
  /** Emphasis; `danger` for destructive actions. Default `primary`. */
  variant?: ButtonVariant | LegacyButtonVariant;
  /** Height from the control-size tokens. Default `md`. */
  size?: ButtonSize | LegacyButtonSize;
  /** Shows a spinner, keeps the width, stays focusable and blocks activation. */
  loading?: boolean;
  startIcon?: LucideIcon;
  endIcon?: LucideIcon;
  fullWidth?: boolean;
  /** Style the child element (e.g. a link) as a button. */
  asChild?: boolean;
}

/** Triggers an action. Never submits a form unless `type="submit"`. */
const LEGACY_VARIANTS: Record<LegacyButtonVariant, ButtonVariant> = {
  default: 'primary',
  destructive: 'danger',
};
const LEGACY_SIZES: Record<LegacyButtonSize, ButtonSize> = {
  default: 'md',
  icon: 'md',
  'icon-sm': 'sm',
  'icon-lg': 'lg',
};

export function Button({
  variant: variantProp = 'primary',
  size: sizeProp = 'md',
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
  let variant = variantProp as ButtonVariant;
  if (variantProp in LEGACY_VARIANTS) {
    warnShim(`Button.variant=${variantProp}`);
    variant = LEGACY_VARIANTS[variantProp as LegacyButtonVariant];
  }
  let size = sizeProp as ButtonSize;
  const iconOnly = sizeProp.startsWith('icon');
  if (sizeProp in LEGACY_SIZES) {
    warnShim(`Button.size=${sizeProp}`);
    size = LEGACY_SIZES[sizeProp as LegacyButtonSize];
  }
  const shared = {
    className: cx(styles.root, iconOnly ? iconButtonStyles.root : undefined, className),
    // IconButton passes data-icon-only itself; legacy icon sizes set it here.
    'data-icon-only': iconOnly ? '' : (rest as Record<string, unknown>)['data-icon-only'],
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
