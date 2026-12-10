import type { ComponentPropsWithRef } from 'react';
import type { PropValues, tableContract } from '@konfiqo/foundations';
import styles from '../../generated/styles/table.js';
import { cx } from '../../internal/cx.js';

export type TableDensity = PropValues<typeof tableContract, 'density'>;
export type TableAlign = 'start' | 'center' | 'end';
export type TableSort = 'asc' | 'desc' | 'none';

export interface TableProps extends ComponentPropsWithRef<'table'> {
  density?: TableDensity;
  striped?: boolean;
  stickyHeader?: boolean;
}

/** A data table that scrolls horizontally when it does not fit. */
export function Table({
  density = 'comfortable',
  striped = false,
  stickyHeader = false,
  className,
  ...rest
}: TableProps) {
  return (
    <div className={styles.scroll}>
      <table
        {...rest}
        className={cx(styles.root, className)}
        data-density={density}
        data-striped={striped ? '' : undefined}
        data-sticky-header={stickyHeader ? '' : undefined}
      />
    </div>
  );
}

export function TableCaption({ className, ...rest }: ComponentPropsWithRef<'caption'>) {
  return <caption {...rest} className={cx(styles.caption, className)} />;
}

export function TableHeader({ className, ...rest }: ComponentPropsWithRef<'thead'>) {
  return <thead {...rest} className={cx(styles.header, className)} />;
}

export function TableBody({ className, ...rest }: ComponentPropsWithRef<'tbody'>) {
  return <tbody {...rest} className={cx(styles.body, className)} />;
}

export function TableFooter({ className, ...rest }: ComponentPropsWithRef<'tfoot'>) {
  return <tfoot {...rest} className={cx(styles.footer, className)} />;
}

export interface TableRowProps extends ComponentPropsWithRef<'tr'> {
  selected?: boolean;
}

export function TableRow({ selected, className, ...rest }: TableRowProps) {
  return <tr {...rest} aria-selected={selected} className={cx(styles.row, className)} />;
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending', none: 'none' } as const;

export interface TableHeadProps extends Omit<ComponentPropsWithRef<'th'>, 'align'> {
  align?: TableAlign;
  /** Current sort of this column (sets aria-sort). */
  sort?: TableSort;
  /**
   * Shrink the column to its content and keep it on one line, so the
   * remaining width goes to the columns without `fit`. For short values:
   * ranks, codes, amounts, statuses, dates.
   */
  fit?: boolean;
}

export function TableHead({
  align = 'start',
  sort,
  fit = false,
  scope = 'col',
  className,
  ...rest
}: TableHeadProps) {
  return (
    <th
      {...rest}
      scope={scope}
      aria-sort={sort ? ARIA_SORT[sort] : undefined}
      className={cx(styles.head, className)}
      data-align={align}
      data-fit={fit ? '' : undefined}
    />
  );
}

export interface TableCellProps extends Omit<ComponentPropsWithRef<'td'>, 'align'> {
  align?: TableAlign;
  /** Tabular figures, end-aligned. */
  numeric?: boolean;
  /** Keep the text on one line: use it in a column whose head has `fit`. */
  fit?: boolean;
}

export function TableCell({
  align = 'start',
  numeric = false,
  fit = false,
  className,
  ...rest
}: TableCellProps) {
  return (
    <td
      {...rest}
      className={cx(styles.cell, className)}
      data-align={align}
      data-numeric={numeric ? '' : undefined}
      data-fit={fit ? '' : undefined}
    />
  );
}
