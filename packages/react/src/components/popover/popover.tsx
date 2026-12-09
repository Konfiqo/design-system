'use client';

import type { ComponentPropsWithRef } from 'react';
import { Popover as PopoverPrimitive } from 'radix-ui';
import type { popoverContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/popover.js';
import { usePortalContainer } from '../../internal/context.js';
import { cx } from '../../internal/cx.js';
import { LayerPresence, useGatedOpen } from '../../internal/layer-gate.js';

export type PopoverWidth = PropValues<typeof popoverContract, 'width'>;
export type PopoverSide = PropValues<typeof popoverContract, 'side'>;
export type PopoverAlign = PropValues<typeof popoverContract, 'align'>;

export type PopoverProps = PopoverPrimitive.PopoverProps;

/** Non-modal floating content anchored to a trigger. */
export function Popover({ open, defaultOpen, onOpenChange, ...rest }: PopoverProps) {
  const state = useGatedOpen({ open, defaultOpen, onOpenChange });
  return <PopoverPrimitive.Root {...rest} {...state} />;
}

export function PopoverTrigger(props: ComponentPropsWithRef<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger {...props} />;
}

export interface PopoverContentProps extends Omit<
  ComponentPropsWithRef<typeof PopoverPrimitive.Content>,
  'side' | 'align'
> {
  side?: PopoverSide;
  align?: PopoverAlign;
  /** Default `md`. */
  width?: PopoverWidth;
}

export function PopoverContent({
  side = 'bottom',
  align = 'center',
  width = 'md',
  className,
  children,
  ...rest
}: PopoverContentProps) {
  const container = usePortalContainer();
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Content
        sideOffset={4}
        collisionPadding={8}
        {...rest}
        side={side}
        align={align}
        className={cx(styles.content, className)}
        data-width={width}
      >
        {children}
        <LayerPresence />
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
