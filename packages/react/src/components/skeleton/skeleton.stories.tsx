import type { Meta, StoryObj } from '@storybook/react';
import { Skeleton } from './skeleton.js';

const meta = { title: 'Display/Skeleton', component: Skeleton } satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = { args: { width: '240px' } };

export const Shapes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 12, alignItems: 'center', maxWidth: 360 }}>
      <Skeleton shape="circle" />
      <div style={{ display: 'grid', gap: 6, flex: 1 }}>
        <Skeleton shape="text" width="70%" />
        <Skeleton shape="text" width="40%" />
      </div>
      <Skeleton shape="rect" width="64px" height="32px" />
    </div>
  ),
};
