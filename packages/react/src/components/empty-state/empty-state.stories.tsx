import type { Meta, StoryObj } from '@storybook/react';
import { Inbox } from '@konfiqo/icons-react';
import { Button } from '../button/button.js';
import { EmptyState } from './empty-state.js';

const meta = {
  title: 'Display/EmptyState',
  component: EmptyState,
  args: {
    icon: Inbox,
    title: 'Henüz sipariş yok',
    description: 'İlk siparişiniz geldiğinde burada görünür.',
    action: (
      <Button variant="secondary" size="sm">
        Yeni sipariş
      </Button>
    ),
  },
} satisfies Meta<typeof EmptyState>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Small: Story = { args: { size: 'sm' } };
