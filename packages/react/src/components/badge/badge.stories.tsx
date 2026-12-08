import type { Meta, StoryObj } from '@storybook/react';
import { badgeContract } from '@konfiqo/foundations';
import { Badge } from './badge.js';

const meta = {
  title: 'Display/Badge',
  component: Badge,
  args: { children: 'Taslak' },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Matrix: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      {badgeContract.props.variant.values.map((variant) => (
        <div key={variant} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {badgeContract.props.tone.values.map((tone) => (
            <Badge key={tone} tone={tone} variant={variant}>
              {tone}
            </Badge>
          ))}
        </div>
      ))}
    </div>
  ),
};
