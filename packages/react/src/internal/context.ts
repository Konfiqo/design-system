'use client';

import { createContext, useContext } from 'react';
import { MESSAGES, type Locale, type Messages } from './messages.js';

export interface DesignSystemContextValue {
  readonly locale: Locale;
  readonly portalContainer: HTMLElement | undefined;
  /** True below a DesignSystemProvider (which supplies the shared tooltip delay). */
  readonly withinProvider: boolean;
}

export const DesignSystemContext = createContext<DesignSystemContextValue>({
  locale: 'tr',
  portalContainer: undefined,
  withinProvider: false,
});

export function useLocale(): Locale {
  return useContext(DesignSystemContext).locale;
}

/** Built-in strings for the provider's locale (Turkish without a provider). */
export function useMessages(): Messages {
  return MESSAGES[useLocale()];
}

/** Where overlays portal to: the provider's container, else the document body. */
export function usePortalContainer(): HTMLElement | undefined {
  return useContext(DesignSystemContext).portalContainer;
}

export function useWithinProvider(): boolean {
  return useContext(DesignSystemContext).withinProvider;
}
