'use client';

import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Slot } from 'radix-ui';
import { ChevronRight, Icon, PanelLeft, type LucideIcon } from '@konfiqo/icons-react';
import styles from '../../generated/styles/sidebar.js';
import { useMessages } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { ShellContext, useShell } from '../../internal/shell-context.js';
import { useControllable } from '../../internal/use-controllable.js';
import { IconButton, type IconButtonProps } from '../icon-button/icon-button.js';
import { Popover, PopoverContent, PopoverTrigger } from '../popover/popover.js';
import { Sheet } from '../sheet/sheet.js';
import { Tooltip } from '../tooltip/tooltip.js';
import { VisuallyHidden } from '../visually-hidden/visually-hidden.js';

const SidebarContext = createContext({ collapsed: false, mobile: false });
/** How many SidebarGroups enclose an item (0 at the top level). */
const DepthContext = createContext(0);
/** Set inside a collapsed group's flyout: items close it, nested groups render as sections. */
const FlyoutContext = createContext<{ close: () => void } | null>(null);

function depthStyle(depth: number, style: CSSProperties | undefined): CSSProperties | undefined {
  return depth > 0 ? ({ ...style, '--_depth': String(depth) } as CSSProperties) : style;
}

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
  const depth = useContext(DepthContext);
  const flyout = useContext(FlyoutContext);
  const shell = useShell();
  const Comp = (asChild ? Slot.Root : rest.href === undefined ? 'button' : 'a') as 'a';
  const element = (
    <Comp
      {...(asChild || rest.href !== undefined ? {} : { type: 'button' })}
      {...rest}
      title={rest.title ?? (depth > 0 ? label : undefined)}
      style={depthStyle(depth, rest.style)}
      aria-current={active ? 'page' : undefined}
      className={cx(styles.item, className)}
      data-active={active ? '' : undefined}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);
        flyout?.close();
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

export interface SidebarGroupProps extends Omit<
  ComponentPropsWithRef<'div'>,
  'children' | 'title'
> {
  icon?: LucideIcon;
  /** Trigger text; the group's accessible name and its tooltip when collapsed. */
  label: string;
  /** The group contains the current page. */
  active?: boolean;
  /** Controlled open state. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  badge?: ReactNode;
  /** SidebarItems and SidebarGroups, any depth. */
  children?: ReactNode;
}

/**
 * A collapsible group of items, nestable to any depth. When the sidebar is collapsed a top-level
 * group is an icon that opens its items in a flyout, where nested groups become titled sections.
 */
export function SidebarGroup({
  icon,
  label,
  active = false,
  open,
  defaultOpen = false,
  onOpenChange,
  badge,
  children,
  className,
  style,
  ...rest
}: SidebarGroupProps) {
  const { collapsed } = useContext(SidebarContext);
  const depth = useContext(DepthContext);
  const inFlyout = useContext(FlyoutContext) !== null;
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange);
  const [flyoutOpen, setFlyoutOpen] = useState(false);
  const flyout = useMemo(
    () => ({
      close: () => {
        setFlyoutOpen(false);
      },
    }),
    [],
  );
  const triggerId = useId();
  const listId = useId();

  if (inFlyout) {
    return (
      <SidebarSection {...rest} title={label} className={className} style={style}>
        {children}
      </SidebarSection>
    );
  }

  if (collapsed && depth === 0) {
    return (
      <div {...rest} className={className} style={style}>
        <Popover open={flyoutOpen} onOpenChange={setFlyoutOpen}>
          <Tooltip content={label} side="right">
            <PopoverTrigger asChild>
              <button type="button" className={styles.item} data-active={active ? '' : undefined}>
                {icon ? <Icon icon={icon} className={styles.icon} /> : null}
                <VisuallyHidden>{label}</VisuallyHidden>
              </button>
            </PopoverTrigger>
          </Tooltip>
          <PopoverContent side="right" align="start" aria-label={label} className={styles.flyout}>
            <SidebarContext.Provider value={{ collapsed: false, mobile: false }}>
              <FlyoutContext.Provider value={flyout}>
                <p className={styles.sectionTitle} aria-hidden="true">
                  {label}
                </p>
                <div className={styles.section}>{children}</div>
              </FlyoutContext.Provider>
            </SidebarContext.Provider>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  return (
    <div {...rest} className={cx(styles.group, className)} style={style}>
      <button
        type="button"
        id={triggerId}
        title={depth > 0 ? label : undefined}
        className={styles.item}
        style={depthStyle(depth, undefined)}
        aria-expanded={isOpen}
        aria-controls={listId}
        data-active={active ? '' : undefined}
        data-trail={active ? '' : undefined}
        data-open={isOpen ? '' : undefined}
        onClick={() => {
          setOpen(!isOpen);
        }}
      >
        {icon ? <Icon icon={icon} className={styles.icon} /> : null}
        <span className={styles.label}>{label}</span>
        {badge !== undefined ? <span className={styles.badge}>{badge}</span> : null}
        <Icon icon={ChevronRight} className={styles.chevron} />
      </button>
      <div
        id={listId}
        role="group"
        aria-labelledby={triggerId}
        className={styles.groupList}
        hidden={!isOpen}
      >
        {isOpen ? (
          <DepthContext.Provider value={depth + 1}>{children}</DepthContext.Provider>
        ) : null}
      </div>
    </div>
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
