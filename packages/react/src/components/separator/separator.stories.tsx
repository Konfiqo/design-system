import type { Meta, StoryObj } from '@storybook/react';
import { Separator } from './separator.js';

const meta = {
  title: 'Layout/Separator',
  component: Separator,
} satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Orientation: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Separator orientation="horizontal" />
      <div style={{ display: 'flex', height: 32, gap: 16 }}>
        <span>A</span>
        <Separator orientation="vertical" />
        <span>B</span>
      </div>
    </div>
  ),
};

export const Meaningful: Story = { args: { decorative: false } };
