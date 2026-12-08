import type { Meta, StoryObj } from '@storybook/react';
import { Checkbox } from './checkbox.js';

const meta = {
  title: 'Forms/Checkbox',
  component: Checkbox,
  args: { label: 'Koşulları kabul ediyorum' },
} satisfies Meta<typeof Checkbox>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Checked: Story = { args: { defaultChecked: true } };
export const Indeterminate: Story = { args: { checked: 'indeterminate', label: 'Tümünü seç' } };
export const WithDescription: Story = { args: { description: 'Kampanya e-postaları alırsınız.' } };
export const Invalid: Story = { args: { invalid: true } };
export const Disabled: Story = { args: { disabled: true } };
