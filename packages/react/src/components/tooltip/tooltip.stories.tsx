import type { Meta, StoryObj } from '@storybook/react';
import { tooltipContract } from '@konfiqo/foundations';
import { Download } from '@konfiqo/icons-react';
import { IconButton } from '../icon-button/icon-button.js';
import { Tooltip } from './tooltip.js';

const meta = {
  title: 'Overlays/Tooltip',
  component: Tooltip,
  args: {
    content: 'Dışa aktar',
    children: <IconButton icon={Download} label="Dışa aktar" variant="outline" />,
  },
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Sides: Story = {
  render: () => (
    <div style={{ display: 'flex', gap: 48, padding: 48 }}>
      {tooltipContract.props.side.values.map((side) => (
        <Tooltip key={side} side={side} content={side}>
          <IconButton icon={Download} label={side} variant="outline" />
        </Tooltip>
      ))}
    </div>
  ),
};
