import type { Meta, StoryObj } from '@storybook/react';
import { Copy, Pencil, Trash2 } from '@konfiqo/icons-react';
import { Button } from '../button/button.js';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './dropdown-menu.js';

const meta = { title: 'Overlays/DropdownMenu', component: DropdownMenu } satisfies Meta<
  typeof DropdownMenu
>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <DropdownMenu {...args}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline">İşlemler</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Sipariş</DropdownMenuLabel>
        <DropdownMenuItem startIcon={Pencil} shortcut="⌘E">
          Düzenle
        </DropdownMenuItem>
        <DropdownMenuItem startIcon={Copy} disabled>
          Kopyala
        </DropdownMenuItem>
        <DropdownMenuCheckboxItem checked>Arşivde göster</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" startIcon={Trash2}>
          Sil
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  ),
};
