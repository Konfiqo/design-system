'use client';

import { useMemo, type ReactNode } from 'react';
import { Direction, Tooltip } from 'radix-ui';
import { DesignSystemContext } from '../internal/context.js';
import type { Locale } from '../internal/messages.js';

export interface DesignSystemProviderProps {
  /** Language of built-in strings and date formats. Default `tr`. */
  locale?: Locale;
  /** Element overlays portal into (e.g. the sandbox frame's root). Default: `document.body`. */
  portalContainer?: HTMLElement | null;
  children?: ReactNode;
}

/** Locale, portal container and shared overlay behaviour for every component below it. */
export function DesignSystemProvider({
  locale = 'tr',
  portalContainer,
  children,
}: DesignSystemProviderProps) {
  const value = useMemo(
    () => ({ locale, portalContainer: portalContainer ?? undefined, withinProvider: true }),
    [locale, portalContainer],
  );
  return (
    <DesignSystemContext.Provider value={value}>
      <Direction.Provider dir="ltr">
        <Tooltip.Provider delayDuration={400}>{children}</Tooltip.Provider>
      </Direction.Provider>
    </DesignSystemContext.Provider>
  );
}
