'use client';

import { useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import { Direction, Tooltip } from 'radix-ui';
import { DesignSystemContext } from '../internal/context.js';
import { ScreenHold, type LayerHost } from '../internal/layer-gate.js';
import type { Locale } from '../internal/messages.js';

export interface DesignSystemProviderProps {
  /** Language of built-in strings and date formats. Default `tr`. */
  locale?: Locale;
  /** Element overlays portal into (e.g. the sandbox frame's root). Default: `document.body`. */
  portalContainer?: HTMLElement | null;
  /**
   * Asked before a layer (dialog, sheet, popover, select, menu, date picker) opens, and told when
   * the last one has closed. For a sandbox frame that must cover its page first. Default: none,
   * layers open at once.
   */
  layerHost?: LayerHost;
  children?: ReactNode;
}

/** Locale, portal container and shared overlay behaviour for every component below it. */
export function DesignSystemProvider({
  locale = 'tr',
  portalContainer,
  layerHost,
  children,
}: DesignSystemProviderProps) {
  // One hold per provider, kept across renders even if `layerHost` is a new object each time.
  const [hold] = useState(() => new ScreenHold());
  // Layout effects run before any layer's passive effect asks the host.
  useLayoutEffect(() => {
    hold.setHost(layerHost);
  }, [hold, layerHost]);
  const hasHost = layerHost !== undefined;
  const value = useMemo(
    () => ({
      locale,
      portalContainer: portalContainer ?? undefined,
      withinProvider: true,
      screenHold: hasHost ? hold : undefined,
    }),
    [locale, portalContainer, hasHost, hold],
  );
  return (
    <DesignSystemContext.Provider value={value}>
      <Direction.Provider dir="ltr">
        <Tooltip.Provider delayDuration={400}>{children}</Tooltip.Provider>
      </Direction.Provider>
    </DesignSystemContext.Provider>
  );
}
