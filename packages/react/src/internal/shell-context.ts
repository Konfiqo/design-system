'use client';

import { createContext, useContext, useSyncExternalStore } from 'react';

/** Below the `breakpoint.md` token (768px): the sidebar becomes a sheet. */
export const MOBILE_QUERY = '(max-width: 767.98px)';

export interface ShellState {
  /** Mobile only: whether the sidebar sheet is open. */
  readonly sidebarOpen: boolean;
  readonly setSidebarOpen: (open: boolean) => void;
  /** Desktop only: whether the sidebar shows icons only. */
  readonly collapsed: boolean;
  readonly setCollapsed: (collapsed: boolean) => void;
  /** Below the md breakpoint (false during server rendering). */
  readonly isMobile: boolean;
}

/** The Sidebar owns its collapsed state (it may be controlled) and lends it to the shell. */
export interface SidebarRegistration {
  readonly collapsed: boolean;
  readonly setCollapsed: (collapsed: boolean) => void;
}

export interface ShellContextValue extends ShellState {
  readonly register: (registration: SidebarRegistration | null) => void;
}

const noop = () => undefined;

export const ShellContext = createContext<ShellContextValue>({
  sidebarOpen: false,
  setSidebarOpen: noop,
  collapsed: false,
  setCollapsed: noop,
  isMobile: false,
  register: noop,
});

/** Shell state for custom triggers and layouts; inert outside an AppShell. */
export function useShell(): ShellState {
  const { sidebarOpen, setSidebarOpen, collapsed, setCollapsed, isMobile } =
    useContext(ShellContext);
  return { sidebarOpen, setSidebarOpen, collapsed, setCollapsed, isMobile };
}

function subscribe(onChange: () => void): () => void {
  const list = window.matchMedia(MOBILE_QUERY);
  list.addEventListener('change', onChange);
  return () => {
    list.removeEventListener('change', onChange);
  };
}

/** Whether the viewport is below the md breakpoint; false on the server (desktop first). */
export function useIsMobile(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false,
  );
}
