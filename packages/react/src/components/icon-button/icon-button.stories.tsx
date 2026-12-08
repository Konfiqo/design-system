import type { Meta, StoryObj } from '@storybook/react';
import { iconButtonContract } from '@konfiqo/foundations';
import { Pencil, Trash } from '@konfiqo/icons-react';
import { IconButton } from './icon-button.js';

const meta = {
  title: 'Actions/IconButton',
  component: IconButton,
  args: { icon: Pencil, label: 'Düzenle' },
} satisfies Meta<typeof IconButton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      {iconButtonContract.props.variant.values.map((variant) => (
        <IconButton key={variant} icon={Trash} label={`Sil (${variant})`} variant={variant} />
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      {iconButtonContract.props.size.values.map((size) => (
        <IconButton
          key={size}
          icon={Pencil}
          label={`Düzenle (${size})`}
          size={size}
          variant="outline"
        />
      ))}
    </div>
  ),
};

export const Loading: Story = { args: { loading: true } };
