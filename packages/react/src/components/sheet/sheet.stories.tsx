import type { Meta, StoryObj } from '@storybook/react';
import { sheetContract } from '@konfiqo/foundations';
import { Button } from '../button/button.js';
import { Sheet } from './sheet.js';

const meta = {
  title: 'Overlays/Sheet',
  component: Sheet,
  args: {
    title: 'Müşteri',
    description: 'Ayşe Yılmaz',
    trigger: <Button>Aç</Button>,
    children: 'Detaylar',
  },
} satisfies Meta<typeof Sheet>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sides: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      {sheetContract.props.side.values.map((side) => (
        <Sheet
          key={side}
          side={side}
          title={`Kenar ${side}`}
          trigger={<Button variant="outline">{side}</Button>}
        >
          İçerik
        </Sheet>
      ))}
    </div>
  ),
};
