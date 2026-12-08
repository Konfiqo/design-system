'use client';

import type { ComponentPropsWithRef, ElementType } from 'react';
import { ChevronRight, Icon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/breadcrumbs.js';
import { useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps extends Omit<ComponentPropsWithRef<'nav'>, 'children'> {
  /** From the root to this page; the last item is the current page. */
  items: readonly BreadcrumbItem[];
  /** Link element for items with an href (a framework link). Default `a`. */
  linkComponent?: ElementType<{
    href: string;
    className?: string;
    'aria-current'?: 'page';
    children?: string;
  }>;
}

/** Where the page sits. */
export function Breadcrumbs({
  items,
  linkComponent: LinkComponent = 'a',
  className,
  ...rest
}: BreadcrumbsProps) {
  const messages = useMessages();
  return (
    <nav aria-label={messages.breadcrumb} {...rest} className={className}>
      <ol className={styles.list}>
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${String(index)}-${item.label}`} className={styles.item}>
              {item.href === undefined ? (
                <span
                  className={cx(last ? styles.current : undefined)}
                  aria-current={last ? 'page' : undefined}
                >
                  {item.label}
                </span>
              ) : (
                <LinkComponent
                  href={item.href}
                  className={last ? styles.current : styles.link}
                  {...(last ? { 'aria-current': 'page' as const } : {})}
                >
                  {item.label}
                </LinkComponent>
              )}
              {last ? null : <Icon icon={ChevronRight} size="sm" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
