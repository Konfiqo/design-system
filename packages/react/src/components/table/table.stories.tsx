import type { Meta, StoryObj } from '@storybook/react';
import { Badge } from '../badge/badge.js';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from './table.js';

const rows = [
  { id: 'S-1001', customer: 'Ayşe Yılmaz', status: 'Ödendi', total: '1.250,00' },
  { id: 'S-1002', customer: 'İsmail Öztürk', status: 'Bekliyor', total: '89,90' },
  { id: 'S-1003', customer: 'Çağla Şen', status: 'Ödendi', total: '12.400,00' },
];

const meta = { title: 'Display/Table', component: Table } satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Table {...args}>
      <TableCaption>Son siparişler</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>No</TableHead>
          <TableHead sort="asc">Müşteri</TableHead>
          <TableHead>Durum</TableHead>
          <TableHead align="end">Tutar</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((r, i) => (
          <TableRow key={r.id} selected={i === 1}>
            <TableCell>{r.id}</TableCell>
            <TableCell>{r.customer}</TableCell>
            <TableCell>
              <Badge tone={r.status === 'Ödendi' ? 'success' : 'warning'}>{r.status}</Badge>
            </TableCell>
            <TableCell numeric>{r.total}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Toplam</TableCell>
          <TableCell numeric>13.739,90</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};
export const Compact: Story = { ...Default, args: { density: 'compact', striped: true } };
