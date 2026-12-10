import { render, screen } from '@testing-library/react';
import { tableContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '../../index.js';

function Sample(props: {
  density?: 'comfortable' | 'compact';
  striped?: boolean;
  stickyHeader?: boolean;
}) {
  return (
    <Table {...props}>
      <TableCaption>Siparişler</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead sort="asc">Müşteri</TableHead>
          <TableHead align="end">Tutar</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow selected>
          <TableCell>Ayşe</TableCell>
          <TableCell numeric>1.250,00</TableCell>
        </TableRow>
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell>Toplam</TableCell>
          <TableCell numeric>1.250,00</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}

describe('Table', () => {
  it('is a captioned table with sortable header semantics', () => {
    render(<Sample />);
    expect(screen.getByRole('table', { name: 'Siparişler' })).toBeTruthy();
    expect(screen.getByRole('columnheader', { name: 'Müşteri' }).getAttribute('aria-sort')).toBe(
      'ascending',
    );
    expect(
      screen.getByRole('columnheader', { name: 'Tutar' }).getAttribute('aria-sort'),
    ).toBeNull();
  });

  it.each([
    ['asc', 'ascending'],
    ['desc', 'descending'],
    ['none', 'none'],
  ] as const)('sort %s → aria-sort %s', (sort, aria) => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead sort={sort}>A</TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    );
    expect(screen.getByRole('columnheader').getAttribute('aria-sort')).toBe(aria);
  });

  it('fit shrinks a column to its content; other columns are untouched', () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead fit>No</TableHead>
            <TableHead>Müşteri</TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    );
    const [fit, rest] = screen.getAllByRole('columnheader');
    expect(fit?.dataset['fit']).toBe('');
    expect(rest?.dataset['fit']).toBeUndefined();
  });

  it('a fit cell keeps its text on one line', () => {
    render(
      <Table>
        <TableBody>
          <TableRow>
            <TableCell fit>9 Ara 2026 01:47</TableCell>
            <TableCell>Ayşe Yılmaz</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const [fit, rest] = screen.getAllByRole('cell');
    expect(fit?.dataset['fit']).toBe('');
    expect(rest?.dataset['fit']).toBeUndefined();
  });

  it('marks selected rows and numeric cells', () => {
    render(<Sample />);
    const rows = screen.getAllByRole('row');
    expect(rows[1]?.getAttribute('aria-selected')).toBe('true');
    expect(screen.getAllByRole('cell', { name: '1.250,00' })[0]?.dataset['numeric']).toBe('');
  });

  it.each(tableContract.props.density.values)('density %s', (density) => {
    render(<Sample density={density} />);
    expect(screen.getByRole('table').dataset['density']).toBe(density);
  });

  it('striped and sticky header flags', () => {
    render(<Sample striped stickyHeader />);
    expect(screen.getByRole('table').dataset).toMatchObject({ striped: '', stickyHeader: '' });
  });

  it('wraps the table in a horizontally scrollable region', () => {
    const { container } = render(<Sample />);
    expect((container.firstElementChild as HTMLElement).className).toMatch(/ds-table-scroll/);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Sample />).container);
  });
});
