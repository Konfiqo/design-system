import type { Meta, StoryObj } from '@storybook/react';
import { nativeSelectContract } from '@konfiqo/foundations';
import { NativeSelect } from './native-select.js';

const options = [
  { value: 'tr', label: 'Türkiye' },
  { value: 'de', label: 'Almanya' },
  { value: 'nl', label: 'Hollanda', disabled: true },
];

const meta = {
  title: 'Forms/NativeSelect',
  component: NativeSelect,
  args: { 'aria-label': 'Ülke', options, placeholder: 'Ülke seçin' },
} satisfies Meta<typeof NativeSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 280 }}>
      {nativeSelectContract.props.size.values.map((size) => (
        <NativeSelect
          key={size}
          aria-label={size}
          size={size}
          options={options}
          defaultValue="tr"
        />
      ))}
    </div>
  ),
};

export const Invalid: Story = { args: { invalid: true } };
