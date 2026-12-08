import type { Meta, StoryObj } from '@storybook/react';
import { Breadcrumbs } from './breadcrumbs.js';

const meta = {
  title: 'Shell/Breadcrumbs',
  component: Breadcrumbs,
  args: {
    items: [
      { label: 'Ana sayfa', href: '#home' },
      { label: 'Siparişler', href: '#orders' },
      { label: 'S-1001' },
    ],
  },
} satisfies Meta<typeof Breadcrumbs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
