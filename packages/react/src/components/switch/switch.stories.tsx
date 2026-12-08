import type { Meta, StoryObj } from '@storybook/react';
import { switchContract } from '@konfiqo/foundations';
import { Switch } from './switch.js';

const meta = {
  title: 'Forms/Switch',
  component: Switch,
  args: { label: 'Bildirimler' },
} satisfies Meta<typeof Switch>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const On: Story = { args: { defaultChecked: true } };
export const Sizes: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 8 }}>
      {switchContract.props.size.values.map((size) => (
        <Switch key={size} size={size} label={`Boyut ${size}`} defaultChecked />
      ))}
    </div>
  ),
};
export const Disabled: Story = { args: { disabled: true } };
