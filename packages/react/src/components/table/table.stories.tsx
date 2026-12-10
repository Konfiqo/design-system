import type { Meta, StoryObj } from '@storybook/react';
import { ChevronDown, Search } from '@konfiqo/icons-react';
import { Badge } from '../badge/badge.js';
import { Button } from '../button/button.js';
import { Card } from '../card/card.js';
import { Input } from '../input/input.js';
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
          <TableHead fit>No</TableHead>
          <TableHead sort="asc">Müşteri</TableHead>
          <TableHead fit>Durum</TableHead>
          <TableHead fit align="end">
            Tutar
          </TableHead>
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
/** In a card: toolbar (search + filter) in one row, the table, a pagination footer. */
export const InCard: Story = {
  render: (args) => (
    <Card padding="none" style={{ overflow: 'hidden', maxWidth: 640 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '16px 22px' }}>
        <strong>Siparişler</strong>
        <div style={{ marginInlineStart: 'auto', inlineSize: 200 }}>
          <Input
            size="sm"
            aria-label="Ara"
            placeholder="Ara"
            startAdornment={<Search size={16} />}
          />
        </div>
        <Button variant="secondary" size="sm" endIcon={ChevronDown}>
          Durum
        </Button>
      </div>
      <Table {...args}>
        <TableHeader>
          <TableRow>
            <TableHead>No</TableHead>
            <TableHead>Müşteri</TableHead>
            <TableHead align="end">Tutar</TableHead>
            <TableHead>Durum</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={r.id} selected={i === 1}>
              <TableCell style={{ fontWeight: 700 }}>{r.id}</TableCell>
              <TableCell>{r.customer}</TableCell>
              <TableCell numeric>{r.total}</TableCell>
              <TableCell>
                <Badge tone={r.status === 'Ödendi' ? 'success' : 'warning'}>{r.status}</Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <div
        style={{
          display: 'flex',
          padding: '14px 22px',
          borderBlockStart: '1px solid var(--ds-color-border-default)',
          color: 'var(--ds-color-text-muted)',
        }}
      >
        1–3 / 3<span style={{ marginInlineStart: 'auto' }}>Sayfa 1 / 1</span>
      </div>
    </Card>
  ),
};

export const Compact: Story = { ...Default, args: { density: 'compact', striped: true } };
