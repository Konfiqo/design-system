import type { Meta, StoryObj } from '@storybook/react';
import { inputContract } from '@konfiqo/foundations';
import { Icon, Search } from '@konfiqo/icons-react';
import { Input } from './input.js';

const meta = {
  title: 'Forms/Input',
  component: Input,
  args: { 'aria-label': 'Ara', placeholder: 'Ara' },
} satisfies Meta<typeof Input>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 280 }}>
      {inputContract.props.size.values.map((size) => (
        <Input key={size} aria-label={size} size={size} placeholder={size} />
      ))}
    </div>
  ),
};

export const Adornments: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 280 }}>
      <Input aria-label="Ara" startAdornment={<Icon icon={Search} size="sm" />} placeholder="Ara" />
      <Input aria-label="Tutar" inputMode="decimal" startAdornment="₺" endAdornment="KDV dahil" />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 280 }}>
      <Input aria-label="Geçersiz" invalid defaultValue="hatalı" />
      <Input aria-label="Devre dışı" disabled defaultValue="kilitli" />
    </div>
  ),
};
