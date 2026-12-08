import type { Meta, StoryObj } from '@storybook/react';
import { VisuallyHidden } from './visually-hidden.js';

const meta = { title: 'Layout/VisuallyHidden', component: VisuallyHidden } satisfies Meta<
  typeof VisuallyHidden
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <button type="button">
      ×<VisuallyHidden>Kapat</VisuallyHidden>
    </button>
  ),
};
