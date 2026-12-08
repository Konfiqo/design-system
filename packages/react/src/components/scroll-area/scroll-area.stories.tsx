import type { Meta, StoryObj } from '@storybook/react';
import { ScrollArea } from './scroll-area.js';

const meta = { title: 'Disclosure/ScrollArea', component: ScrollArea } satisfies Meta<
  typeof ScrollArea
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    label: 'Bildirimler',
    maxHeight: '10rem',
    children: Array.from({ length: 20 }, (_, i) => <p key={i}>Bildirim {i + 1}</p>),
  },
};

export const Horizontal: Story = {
  args: {
    label: 'Etiketler',
    orientation: 'horizontal',
    children: <div style={{ whiteSpace: 'nowrap' }}>{'Uzun içerik · '.repeat(40)}</div>,
  },
};
