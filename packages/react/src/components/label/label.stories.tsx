import type { Meta, StoryObj } from '@storybook/react';
import { Input } from '../input/input.js';
import { Label } from './label.js';

const meta = { title: 'Forms/Label', component: Label } satisfies Meta<typeof Label>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 6, maxWidth: 280 }}>
      <Label htmlFor="story-q" required>
        Ara
      </Label>
      <Input id="story-q" />
    </div>
  ),
};
