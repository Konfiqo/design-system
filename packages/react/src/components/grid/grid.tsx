import type { ComponentPropsWithRef, CSSProperties } from 'react';
import type { gridContract, PropValues } from '@konfiqo/foundations';
import styles from '../../generated/styles/grid.js';
import { cx } from '../../internal/cx.js';

export type GridColumns = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type GridMinItemWidth = PropValues<typeof gridContract, 'minItemWidth'>;
export type GridGap = PropValues<typeof gridContract, 'gap'>;

interface GridBase extends ComponentPropsWithRef<'div'> {
  /** Space between cells from the spacing scale. Default `md`. */
  gap?: GridGap;
}
/** Either a fixed column count or a minimum column width (as many columns as fit). */
export type GridProps = GridBase &
  (
    | { columns?: GridColumns; minItemWidth?: never }
    | { minItemWidth: GridMinItemWidth; columns?: never }
  );

/** A grid with a fixed number of columns, or as many columns of a minimum width as fit. */
export function Grid({ columns, minItemWidth, gap = 'md', className, style, ...rest }: GridProps) {
  const auto = minItemWidth !== undefined;
  const vars = auto ? style : ({ ...style, '--_columns': String(columns ?? 1) } as CSSProperties);
  return (
    <div
      {...rest}
      className={cx(styles.root, className)}
      style={vars}
      data-layout={auto ? 'auto' : 'columns'}
      data-min={minItemWidth}
      data-gap={gap}
    />
  );
}
