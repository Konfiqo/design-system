import type { Meta, StoryObj } from '@storybook/react';
import { badgeContract } from '@konfiqo/foundations';
import { CircleCheck, CircleDashed, TriangleAlert, X } from '@konfiqo/icons-react';
import { Badge } from './badge.js';

const meta = {
  title: 'Display/Badge',
  component: Badge,
  args: { children: 'Taslak' },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Status badges always carry a glyph and text, so the meaning never depends on colour alone. */
export const Status: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      <Badge tone="success">
        <CircleCheck aria-hidden="true" />
        Aktif
      </Badge>
      <Badge>
        <CircleDashed aria-hidden="true" />
        Taslak
      </Badge>
      <Badge tone="warning">
        <TriangleAlert aria-hidden="true" />
        Beklemede
      </Badge>
      <Badge tone="danger">
        <X aria-hidden="true" />
        Hata
      </Badge>
      <Badge tone="info">Platform tarafından yönetiliyor</Badge>
    </div>
  ),
};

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
