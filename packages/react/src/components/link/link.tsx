'use client';

import type { ComponentPropsWithRef } from 'react';
import { Slot } from 'radix-ui';
import styles from '../../generated/styles/link.js';
import { useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { VisuallyHidden } from '../visually-hidden/visually-hidden.js';

export interface LinkProps extends ComponentPropsWithRef<'a'> {
  href: string;
  /** Opens in a new tab (noopener) and tells screen readers. */
  external?: boolean;
  /** Style the child element (e.g. a framework link) instead of rendering an `<a>`. */
  asChild?: boolean;
}

/** An underlined text link, readable on any brand color. */
export function Link({
  external = false,
  asChild = false,
  className,
  children,
  ...rest
}: LinkProps) {
  const messages = useMessages();
  const target = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  if (asChild) {
    return (
      <Slot.Root {...rest} {...target} className={cx(styles.root, className)}>
        {children}
      </Slot.Root>
    );
  }
  return (
    <a {...rest} {...target} className={cx(styles.root, className)}>
      {children}
      {external ? <VisuallyHidden>{` ${messages.opensInNewTab}`}</VisuallyHidden> : null}
    </a>
  );
}
