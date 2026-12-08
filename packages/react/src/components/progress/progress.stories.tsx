import type { Meta, StoryObj } from '@storybook/react';
import { progressContract } from '@konfiqo/foundations';
import { Progress } from './progress.js';

const meta = {
  title: 'Display/Progress',
  component: Progress,
  args: { label: 'Yükleme', value: 40 },
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Indeterminate: Story = { render: () => <Progress label="Yükleme" /> };

export const Tones: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 12, maxWidth: 360 }}>
      {progressContract.props.tone.values.map((tone, i) => (
        <Progress key={tone} tone={tone} label={tone} value={(i + 1) * 20} />
      ))}
    </div>
  ),
};
