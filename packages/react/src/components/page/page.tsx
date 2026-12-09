import type { ComponentPropsWithRef, ReactNode } from 'react';
import type { pageContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/page.js';
import { cx } from '../../internal/cx.js';

export type PageLayout = PropValues<typeof pageContract, 'layout'>;
export type PageWidth = PropValues<typeof pageContract, 'width'>;

export interface PageProps extends ComponentPropsWithRef<'div'> {
  /** `flow`: the document scrolls. `fill`: the body fills the remaining viewport; panes scroll. */
  layout?: PageLayout;
  width?: PageWidth;
}

/** A page inside the shell (the shell owns the <main>). */
export function Page({ layout = 'flow', width = 'default', className, ...rest }: PageProps) {
  return (
    <div {...rest} className={cx(styles.root, className)} data-layout={layout} data-width={width} />
  );
}

export interface PageHeaderProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  /** The page's h1. */
  title: ReactNode;
  /** Short section name shown above the title (for example the module the page belongs to). */
  eyebrow?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  /** Breadcrumbs above the title. */
  breadcrumbs?: ReactNode;
}

export function PageHeader({
  title,
  eyebrow,
  description,
  actions,
  breadcrumbs,
  className,
  ...rest
}: PageHeaderProps) {
  return (
    <div {...rest} className={cx(styles.header, className)}>
      {breadcrumbs}
      <div className={styles.headerRow}>
        <div className={styles.headerText}>
          {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
          <h1 className={styles.title}>{title}</h1>
          {description ? <p className={styles.description}>{description}</p> : null}
        </div>
        {actions ? <div className={styles.actions}>{actions}</div> : null}
      </div>
    </div>
  );
}

/** The page content; in `fill` it takes the remaining height (min-height 0). */
export function PageBody({ className, ...rest }: ComponentPropsWithRef<'div'>) {
  return <div {...rest} className={cx(styles.body, className)} />;
}
