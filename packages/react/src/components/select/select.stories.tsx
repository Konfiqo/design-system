import type { Meta, StoryObj } from '@storybook/react';
import { selectContract } from '@konfiqo/foundations';
import { Select } from './select.js';

const options = [
  { value: 'open', label: 'Açık' },
  { value: 'paid', label: 'Ödendi' },
  { value: 'void', label: 'İptal', disabled: true },
];

const meta = {
  title: 'Forms/Select',
  component: Select,
  args: { 'aria-label': 'Durum', options, placeholder: 'Durum seçin' },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithValue: Story = { args: { defaultValue: 'paid' } };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 240 }}>
      {selectContract.props.size.values.map((size) => (
        <Select key={size} aria-label={size} size={size} options={options} defaultValue="open" />
      ))}
    </div>
  ),
};
export const Groups: Story = {
  args: {
    groups: [
      { label: 'Marmara', options: [{ value: 'ist', label: 'İstanbul' }] },
      { label: 'Ege', options: [{ value: 'izm', label: 'İzmir' }] },
    ],
  },
};
export const Invalid: Story = { args: { invalid: true } };
