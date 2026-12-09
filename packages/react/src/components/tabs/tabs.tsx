'use client';

import type { ComponentPropsWithRef } from 'react';
import { Tabs as TabsPrimitive } from 'radix-ui';
import type { PropValues, tabsContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/tabs.js';
import { cx } from '../../internal/cx.js';

export type TabsListVariant = PropValues<typeof tabsContract, 'variant'>;

export type TabsProps = ComponentPropsWithRef<typeof TabsPrimitive.Root>;

/** Switch between views of the same context. */
export function Tabs(props: TabsProps) {
  return <TabsPrimitive.Root {...props} />;
}

export interface TabsListProps extends ComponentPropsWithRef<typeof TabsPrimitive.List> {
  /** Default `pill` (segmented track); `line` underlines the active tab. */
  variant?: TabsListVariant;
}

export function TabsList({ variant = 'pill', className, ...rest }: TabsListProps) {
  return (
    <TabsPrimitive.List {...rest} className={cx(styles.list, className)} data-variant={variant} />
  );
}

export function TabsTrigger({
  className,
  ...rest
}: ComponentPropsWithRef<typeof TabsPrimitive.Trigger>) {
  return <TabsPrimitive.Trigger {...rest} className={cx(styles.trigger, className)} />;
}

export function TabsContent({
  className,
  ...rest
}: ComponentPropsWithRef<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content {...rest} className={cx(styles.content, className)} />;
}
