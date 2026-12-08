import type { Meta, StoryObj } from '@storybook/react';
import { Button } from '../button/button.js';
import { Checkbox } from '../checkbox/checkbox.js';
import { Popover, PopoverContent, PopoverTrigger } from './popover.js';

const meta = { title: 'Overlays/Popover', component: Popover } satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <Popover {...args}>
      <PopoverTrigger asChild>
        <Button variant="outline">Filtre</Button>
      </PopoverTrigger>
      <PopoverContent aria-label="Filtreler" align="start">
        <div style={{ display: 'grid', gap: 8 }}>
          <Checkbox label="Ödendi" defaultChecked />
          <Checkbox label="Bekliyor" />
          <Button size="sm">Uygula</Button>
        </div>
      </PopoverContent>
    </Popover>
  ),
};
