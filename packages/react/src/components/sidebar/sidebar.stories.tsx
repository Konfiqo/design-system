import type { Meta, StoryObj } from '@storybook/react';
import { Home, Package, Users } from '@konfiqo/icons-react';
import { Sidebar, SidebarItem, SidebarSection } from './sidebar.js';

const meta = {
  title: 'Shell/Sidebar',
  component: Sidebar,
  args: {
    label: 'Ana menü',
    header: <strong>Firma</strong>,
    children: (
      <SidebarSection title="Genel">
        <SidebarItem icon={Home} label="Panel" href="#home" active />
        <SidebarItem icon={Package} label="Siparişler" href="#orders" badge="12" />
        <SidebarItem icon={Users} label="Kullanıcılar" />
      </SidebarSection>
    ),
  },
} satisfies Meta<typeof Sidebar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ blockSize: 360 }}>
      <Sidebar {...args} />
    </div>
  ),
};
export const Collapsed: Story = { ...Default, args: { defaultCollapsed: true } };
