import type { Meta, StoryObj } from '@storybook/react';
import { datePickerContract } from '@konfiqo/foundations';
import { Field } from '../field/field.js';
import { DatePicker } from './date-picker.js';

const meta = {
  title: 'Dates/DatePicker',
  component: DatePicker,
  args: { 'aria-label': 'Vade', defaultValue: '2026-03-29' },
} satisfies Meta<typeof DatePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { defaultValue: null } };

export const InField: Story = {
  render: () => (
    <div style={{ maxWidth: 280 }}>
      <Field label="Vade tarihi" description="Fatura bu tarihte ödenmeli." required>
        <DatePicker min="2026-01-01" />
      </Field>
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8, maxWidth: 240 }}>
      {datePickerContract.props.size.values.map((size) => (
        <DatePicker key={size} size={size} aria-label={size} defaultValue="2026-03-29" />
      ))}
    </div>
  ),
};

export const Invalid: Story = { args: { invalid: true } };
export const Disabled: Story = { args: { disabled: true } };
