import type { Meta, StoryObj } from '@storybook/react';
import { DateRangePicker } from './date-range-picker.js';

const meta = {
  title: 'Dates/DateRangePicker',
  component: DateRangePicker,
  args: { 'aria-label': 'Dönem', defaultValue: { from: '2026-03-01', to: '2026-03-31' } },
} satisfies Meta<typeof DateRangePicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { defaultValue: { from: null, to: null } } };
