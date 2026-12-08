import type { Meta, StoryObj } from '@storybook/react';
import { Textarea } from './textarea.js';

const meta = {
  title: 'Forms/Textarea',
  component: Textarea,
  args: { 'aria-label': 'Not' },
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const NoResize: Story = { args: { resize: 'none', rows: 5 } };
export const Invalid: Story = { args: { invalid: true, defaultValue: 'Çok uzun' } };
export const Disabled: Story = { args: { disabled: true } };
