import type { Meta, StoryObj } from '@storybook/react';
import { spinnerContract } from '@konfiqo/foundations';
import { Spinner } from './spinner.js';

const meta = { title: 'Feedback/Spinner', component: Spinner } satisfies Meta<typeof Spinner>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 16 }}>
      {spinnerContract.props.size.values.map((size) => (
        <Spinner key={size} size={size} label={`Yükleniyor (${size})`} />
      ))}
    </div>
  ),
};
