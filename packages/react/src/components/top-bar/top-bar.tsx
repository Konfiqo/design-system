import type { ComponentPropsWithRef, ReactNode } from 'react';
import styles from '../../generated/styles/top-bar.js';
import { cx } from '../../internal/cx.js';
import { SidebarTrigger } from '../sidebar/sidebar.js';

export interface TopBarProps extends Omit<ComponentPropsWithRef<'header'>, 'children'> {
  /** After the sidebar trigger (breadcrumbs, title). */
  start?: ReactNode;
  /** Middle (search, command palette). */
  center?: ReactNode;
  /** End (theme toggle, user menu). */
  end?: ReactNode;
}

/** The banner above the page; starts with the sidebar trigger. */
export function TopBar({ start, center, end, className, ...rest }: TopBarProps) {
  return (
    <header {...rest} className={cx(styles.root, className)}>
      <div className={styles.start}>
        <SidebarTrigger />
        {start}
      </div>
      {center ? <div className={styles.center}>{center}</div> : null}
      <div className={styles.end}>{end}</div>
    </header>
  );
}
