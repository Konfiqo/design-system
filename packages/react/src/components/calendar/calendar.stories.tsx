import type { Meta, StoryObj } from '@storybook/react';
import { useState } from 'react';
import { Calendar, type DateRange } from './calendar.js';

const meta = { title: 'Dates/Calendar', component: Calendar } satisfies Meta<typeof Calendar>;
export default meta;
type Story = StoryObj<typeof meta>;

function SingleDemo() {
  const [value, setValue] = useState<string | null>('2026-03-29');
  return <Calendar value={value} onValueChange={setValue} />;
}

function RangeDemo() {
  const [value, setValue] = useState<DateRange>({ from: '2026-03-10', to: '2026-03-18' });
  return <Calendar mode="range" value={value} onValueChange={setValue} />;
}

export const Default: Story = { render: () => <SingleDemo /> };
export const Range: Story = { render: () => <RangeDemo /> };

export const MinMax: Story = {
  render: () => (
    <Calendar
      value={null}
      defaultMonth="2026-03-01"
      min="2026-03-05"
      max="2026-03-25"
      disabledDates={(iso) => new Date(`${iso}T12:00:00`).getDay() === 0}
    />
  ),
};
