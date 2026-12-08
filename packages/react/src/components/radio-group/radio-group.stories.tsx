import type { Meta, StoryObj } from '@storybook/react';
import { RadioGroup } from './radio-group.js';

const options = [
  { value: 'std', label: 'Standart', description: '2–4 iş günü' },
  { value: 'exp', label: 'Ekspres', description: 'Yarın', disabled: true },
  { value: 'pick', label: 'Mağazadan al', description: 'Ücretsiz' },
];

const meta = {
  title: 'Forms/RadioGroup',
  component: RadioGroup,
  args: { 'aria-label': 'Teslimat', options, defaultValue: 'std' },
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Horizontal: Story = { args: { orientation: 'horizontal' } };
export const Disabled: Story = { args: { disabled: true } };
