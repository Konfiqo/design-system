import type { Meta, StoryObj } from '@storybook/react';
import { Home, Package, Users } from '@konfiqo/icons-react';
import { Sidebar, SidebarGroup, SidebarItem, SidebarSection } from './sidebar.js';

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

const nested = (
  <>
    <SidebarItem icon={Home} label="Panel" href="#home" />
    <SidebarGroup icon={Users} label="İK" active defaultOpen>
      <SidebarItem label="Personel" href="#staff" />
      <SidebarGroup label="Bordro" active defaultOpen>
        <SidebarItem label="Bordro çalıştırmaları" href="#runs" active />
        <SidebarItem label="Bordro ayarları" href="#payroll-settings" />
      </SidebarGroup>
    </SidebarGroup>
    <SidebarGroup icon={Package} label="Satış" badge="3">
      <SidebarItem label="Siparişler" href="#orders" />
    </SidebarGroup>
  </>
);

/** Groups nest to any depth; the trail to the current page is marked. */
export const Nested: Story = { ...Default, args: { children: nested } };
/** Collapsed: a group is an icon that opens its items in a flyout. */
export const NestedCollapsed: Story = {
  ...Default,
  args: { children: nested, defaultCollapsed: true },
};
