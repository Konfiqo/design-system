'use client';

import type { LucideIcon } from '@konfiqo/icons-react';
import { Icon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/icon-button.js';
import { cx } from '../../internal/cx.js';
import { Button, type ButtonProps } from '../button/button.js';

export interface IconButtonProps extends Omit<
  ButtonProps,
  'children' | 'startIcon' | 'endIcon' | 'asChild' | 'fullWidth'
> {
  icon: LucideIcon;
  /** Accessible name. */
  label: string;
}

/** A square button showing only an icon; `label` is its accessible name. */
export function IconButton({
  icon,
  label,
  variant = 'ghost',
  className,
  ...rest
}: IconButtonProps) {
  return (
    <Button
      {...rest}
      variant={variant}
      aria-label={label}
      data-icon-only=""
      className={cx(styles.root, className)}
    >
      <Icon icon={icon} size="sm" />
    </Button>
  );
}
