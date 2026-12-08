import type { ComponentPropsWithRef } from 'react';
import type { headingContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/heading.js';
import { cx } from '../../internal/cx.js';

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = PropValues<typeof headingContract, 'size'>;

const SIZE_BY_LEVEL: Record<HeadingLevel, HeadingSize> = {
  1: '2xl',
  2: 'xl',
  3: 'lg',
  4: 'md',
  5: 'md',
  6: 'md',
};

export interface HeadingProps extends ComponentPropsWithRef<'h2'> {
  /** Document outline level (h1–h6). */
  level: HeadingLevel;
  /** Visual size; defaults from the level. */
  size?: HeadingSize;
  truncate?: boolean;
}

/** A section heading. The level sets the outline; size only changes the look. */
export function Heading({ level, size, truncate = false, className, ...rest }: HeadingProps) {
  const Element = `h${String(level)}` as 'h1';
  return (
    <Element
      {...rest}
      className={cx(styles.root, className)}
      data-size={size ?? SIZE_BY_LEVEL[level]}
      data-truncate={truncate ? '' : undefined}
    />
  );
}
