import type { ComponentPropsWithRef } from 'react';
import type { PropValues, textContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/text.js';
import { cx } from '../../internal/cx.js';

type C = typeof textContract;
export type TextElement = PropValues<C, 'as'>;
export type TextSize = PropValues<C, 'size'>;
export type TextTone = PropValues<C, 'tone'>;
export type TextWeight = PropValues<C, 'weight'>;

export interface TextProps extends ComponentPropsWithRef<'p'> {
  as?: TextElement;
  size?: TextSize;
  tone?: TextTone;
  weight?: TextWeight;
  truncate?: boolean;
  mono?: boolean;
  /** For `as="label"`. */
  htmlFor?: string;
}

/** Body text. */
export function Text({
  as = 'p',
  size = 'md',
  tone = 'default',
  weight = 'regular',
  truncate = false,
  mono = false,
  className,
  ref,
  ...rest
}: TextProps) {
  // The element varies; its attributes are the common HTML set.
  const Element = as as 'p';
  return (
    <Element
      {...rest}
      ref={ref}
      className={cx(styles.root, className)}
      data-size={size}
      data-tone={tone}
      data-weight={weight}
      data-truncate={truncate ? '' : undefined}
      data-mono={mono ? '' : undefined}
    />
  );
}
