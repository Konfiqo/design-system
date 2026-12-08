import type { ComponentPropsWithRef } from 'react';
import type { PropValues, stackContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/stack.js';
import { cx } from '../../internal/cx.js';

type C = typeof stackContract;
export type StackDirection = PropValues<C, 'direction'>;
export type StackGap = PropValues<C, 'gap'>;
export type StackAlign = PropValues<C, 'align'>;
export type StackJustify = PropValues<C, 'justify'>;
export type StackElement = PropValues<C, 'as'>;

export interface StackProps extends ComponentPropsWithRef<'div'> {
  direction?: StackDirection;
  /** Space between children from the spacing scale. Default `md`. */
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
  /** Rendered element; `ul`/`ol` lose their bullets. Default `div`. */
  as?: StackElement;
}

/** Lays out children in a row or column with a gap from the spacing scale. */
export function Stack({
  direction = 'column',
  gap = 'md',
  align = 'stretch',
  justify = 'start',
  wrap = false,
  as = 'div',
  className,
  ref,
  ...rest
}: StackProps) {
  // The element varies; its attributes are the common HTML set.
  const Element = as as 'div';
  return (
    <Element
      {...rest}
      ref={ref}
      className={cx(styles.root, className)}
      data-direction={direction}
      data-gap={gap}
      data-align={align}
      data-justify={justify}
      data-wrap={wrap ? '' : undefined}
    />
  );
}
