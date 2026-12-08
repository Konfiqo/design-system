import type { Meta, StoryObj } from '@storybook/react';
import { buttonContract } from '@konfiqo/foundations';
import { ArrowRight, Plus } from '@konfiqo/icons-react';
import { Button } from './button.js';

const meta = {
  title: 'Actions/Button',
  component: Button,
  args: { children: 'Kaydet' },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Variants: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {buttonContract.props.variant.values.map((variant) => (
        <Button key={variant} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
      {buttonContract.props.size.values.map((size) => (
        <Button key={size} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 8 }}>
      <Button loading>Kaydediliyor</Button>
      <Button disabled>Devre dışı</Button>
      <Button startIcon={Plus}>Yeni sipariş</Button>
      <Button variant="outline" endIcon={ArrowRight}>
        Devam
      </Button>
    </div>
  ),
};

export const AsLink: Story = {
  render: () => (
    <Button asChild variant="outline">
      <a href="#orders">Siparişler</a>
    </Button>
  ),
};

export const FullWidth: Story = { args: { fullWidth: true } };
