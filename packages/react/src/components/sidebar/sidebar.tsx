'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  type ComponentPropsWithRef,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Slot } from 'radix-ui';
import { Icon, PanelLeft, type LucideIcon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/sidebar.js';
import { useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { ShellContext, useShell } from '../../internal/shell-context.js';
import { useControllable } from '../../internal/use-controllable.js';
import { IconButton, type IconButtonProps } from '../icon-button/icon-button.js';
import { Sheet } from '../sheet/sheet.js';
import { Tooltip } from '../tooltip/tooltip.js';
import { VisuallyHidden } from '../visually-hidden/visually-hidden.js';

const SidebarContext = createContext({ collapsed: false, mobile: false });

export interface SidebarProps extends Omit<ComponentPropsWithRef<'div'>, 'children'> {
  /** Name of the navigation landmark (and of the mobile sheet). */
  label: string;
  header?: ReactNode;
  footer?: ReactNode;
  /** Controlled collapsed state (desktop). */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  children?: ReactNode;
}

/** Main navigation: icons only when collapsed, a left sheet below the md breakpoint. */
export function Sidebar({
  label,
  header,
  footer,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  children,
  className,
  ...rest
}: SidebarProps) {
  const shell = useContext(ShellContext);
  const { register } = shell;
  const [isCollapsed, setCollapsed] = useControllable(
    collapsed,
    defaultCollapsed,
    onCollapsedChange,
  );
  useEffect(() => {
    register({ collapsed: isCollapsed, setCollapsed });
  }, [register, isCollapsed, setCollapsed]);
  useEffect(
    () => () => {
      register(null);
    },
    [register],
  );

  const showCollapsed = isCollapsed && !shell.isMobile;
  const content = (
    <SidebarContext.Provider value={{ collapsed: showCollapsed, mobile: shell.isMobile }}>
      <div className={styles.inner}>
        {header ? <div className={styles.header}>{header}</div> : null}
        <nav aria-label={label} className={styles.nav}>
          {children}
        </nav>
        {footer ? <div className={styles.footer}>{footer}</div> : null}
      </div>
    </SidebarContext.Provider>
  );

  if (shell.isMobile) {
    return (
      <Sheet
        side="left"
        size="sm"
        title={label}
        open={shell.sidebarOpen}
        onOpenChange={shell.setSidebarOpen}
      >
        {content}
      </Sheet>
    );
  }
  return (
    <div
      {...rest}
      className={cx(styles.root, className)}
      data-collapsed={showCollapsed ? '' : undefined}
    >
      {content}
    </div>
  );
}

export interface SidebarSectionProps extends Omit<ComponentPropsWithRef<'div'>, 'title'> {
  title?: string;
}

/** A titled group of items. */
export function SidebarSection({ title, className, children, ...rest }: SidebarSectionProps) {
  const { collapsed } = useContext(SidebarContext);
  const titleId = useId();
  return (
    <div
      {...rest}
      role={title ? 'group' : undefined}
      aria-labelledby={title ? titleId : undefined}
      className={cx(styles.section, className)}
    >
      {title ? (
        collapsed ? (
          <VisuallyHidden id={titleId}>{title}</VisuallyHidden>
        ) : (
          <p id={titleId} className={styles.sectionTitle}>
            {title}
          </p>
        )
      ) : null}
      {children}
    </div>
  );
}

export interface SidebarItemProps extends Omit<ComponentPropsWithRef<'a'>, 'children'> {
  icon?: LucideIcon;
  /** Visible label; the accessible name and tooltip when collapsed. */
  label: string;
  /** The current page (aria-current="page"). */
  active?: boolean;
  badge?: ReactNode;
  /** Render the child element (a framework link) as the item. */
  asChild?: boolean;
  /** With asChild: the link element, without children of its own. */
  children?: ReactNode;
}

/** A navigation link (or a button without href). Closes the mobile sheet when activated. */
export function SidebarItem({
  icon,
  label,
  active = false,
  badge,
  asChild = false,
  children,
  className,
  onClick,
  ...rest
}: SidebarItemProps) {
  const { collapsed, mobile } = useContext(SidebarContext);
  const shell = useShell();
  const Comp = (asChild ? Slot.Root : rest.href === undefined ? 'button' : 'a') as 'a';
  const element = (
    <Comp
      {...(asChild || rest.href !== undefined ? {} : { type: 'button' })}
      {...rest}
      aria-current={active ? 'page' : undefined}
      className={cx(styles.item, className)}
      data-active={active ? '' : undefined}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        if (mobile) shell.setSidebarOpen(false);
      }}
    >
      {icon ? <Icon icon={icon} className={styles.icon} /> : null}
      {asChild ? <Slot.Slottable>{children}</Slot.Slottable> : null}
      {collapsed ? (
        <VisuallyHidden>{label}</VisuallyHidden>
      ) : (
        <span className={styles.label}>{label}</span>
      )}
      {badge !== undefined && !collapsed ? <span className={styles.badge}>{badge}</span> : null}
    </Comp>
  );
  return collapsed ? (
    <Tooltip content={label} side="right">
      {element}
    </Tooltip>
  ) : (
    element
  );
}

export type SidebarTriggerProps = Omit<IconButtonProps, 'icon' | 'label'>;

/** Collapses the sidebar on desktop and opens its sheet on mobile. */
export function SidebarTrigger({ onClick, ...rest }: SidebarTriggerProps) {
  const shell = useShell();
  const messages = useMessages();
  const expanded = shell.isMobile ? shell.sidebarOpen : !shell.collapsed;
  return (
    <IconButton
      variant="ghost"
      {...rest}
      icon={PanelLeft}
      label={messages.toggleSidebar}
      aria-expanded={expanded}
      onClick={(event) => {
        onClick?.(event);
        if (shell.isMobile) shell.setSidebarOpen(!shell.sidebarOpen);
        else shell.setCollapsed(!shell.collapsed);
      }}
    />
  );
}
