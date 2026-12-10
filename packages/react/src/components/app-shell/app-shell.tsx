'use client';

import { useMemo, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import styles from '../../generated/styles/app-shell.js';
import { cx } from '../../internal/cx.js';
import {
  ShellContext,
  useIsMobile,
  type SidebarRegistration,
} from '../../internal/shell-context.js';

export interface AppShellProps extends ComponentPropsWithRef<'div'> {
  /** A Sidebar. */
  sidebar: ReactNode;
  /** A TopBar. Leave it out for no top bar: fill pages then size against a zero top-bar height. */
  topBar?: ReactNode;
  /** The page, rendered inside the one <main>. */
  children?: ReactNode;
}

/**
 * Sidebar, top bar and the page's <main>, over a fixed, non-scrolling layer of ambient colour
 * fields (hidden for reduced transparency and forced colours). The document scrolls the page and
 * the sidebar scrolls on its own; give `html` and `body` `min-height: 100%` so the background
 * covers the whole scroll.
 */
export function AppShell({ sidebar, topBar, children, className, ...rest }: AppShellProps) {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [registration, register] = useState<SidebarRegistration | null>(null);
  const [ownCollapsed, setOwnCollapsed] = useState(false);
  const collapsed = registration?.collapsed ?? ownCollapsed;
  const setCollapsed = registration?.setCollapsed ?? setOwnCollapsed;
  const value = useMemo(
    () => ({ sidebarOpen, setSidebarOpen, collapsed, setCollapsed, isMobile, register }),
    [sidebarOpen, collapsed, setCollapsed, isMobile],
  );
  return (
    <ShellContext.Provider value={value}>
      <div
        {...rest}
        className={cx(styles.root, className)}
        data-collapsed={collapsed && !isMobile ? '' : undefined}
        data-no-topbar={topBar == null ? '' : undefined}
      >
        <div className={styles.ambient} aria-hidden="true" data-ambient="" />
        {sidebar}
        <div className={styles.column}>
          {topBar}
          <main className={styles.main}>{children}</main>
        </div>
      </div>
    </ShellContext.Provider>
  );
}
