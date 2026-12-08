'use client';

import type { ReactElement, ReactNode } from 'react';
import { Tooltip as TooltipPrimitive } from 'radix-ui';
import type { PropValues, tooltipContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/tooltip.js';
import { usePortalContainer, useWithinProvider } from '../../internal/context.js';

export type TooltipSide = PropValues<typeof tooltipContract, 'side'>;

export interface TooltipProps {
  /** The hint. */
  content: ReactNode;
  side?: TooltipSide;
  /** A single focusable element. */
  children: ReactElement;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** A short hint shown on hover and focus of one focusable element. */
export function Tooltip({ content, side = 'top', children, ...state }: TooltipProps) {
  const container = usePortalContainer();
  const withinProvider = useWithinProvider();
  const tooltip = (
    <TooltipPrimitive.Root {...state}>
      <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal container={container}>
        <TooltipPrimitive.Content
          side={side}
          sideOffset={6}
          collisionPadding={8}
          className={styles.content}
        >
          {content}
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
  // Without a DesignSystemProvider, supply Radix's provider with the same delay.
  return withinProvider ? (
    tooltip
  ) : (
    <TooltipPrimitive.Provider delayDuration={400}>{tooltip}</TooltipPrimitive.Provider>
  );
}
