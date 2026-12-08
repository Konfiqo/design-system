import type { Meta, StoryObj } from '@storybook/react';
import { avatarContract } from '@konfiqo/foundations';
import { Avatar } from './avatar.js';

const meta = {
  title: 'Display/Avatar',
  component: Avatar,
  args: { name: 'Ayşe Yılmaz' },
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      {avatarContract.props.size.values.map((size) => (
        <Avatar key={size} size={size} name="İsmail Öztürk" />
      ))}
    </div>
  ),
};
