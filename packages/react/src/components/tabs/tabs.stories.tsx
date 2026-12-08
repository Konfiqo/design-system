import type { Meta, StoryObj } from '@storybook/react';
import { tabsContract } from '@konfiqo/foundations';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs.js';

const meta = {
  title: 'Disclosure/Tabs',
  component: Tabs,
  args: { defaultValue: 'general' },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 24 }}>
      {tabsContract.props.variant.values.map((variant) => (
        <Tabs key={variant} {...args}>
          <TabsList variant={variant} aria-label={`Ayarlar (${variant})`}>
            <TabsTrigger value="general">Genel</TabsTrigger>
            <TabsTrigger value="billing">Faturalama</TabsTrigger>
            <TabsTrigger value="users" disabled>
              Kullanıcılar
            </TabsTrigger>
          </TabsList>
          <TabsContent value="general">Genel ayarlar</TabsContent>
          <TabsContent value="billing">Faturalama ayarları</TabsContent>
          <TabsContent value="users">Kullanıcılar</TabsContent>
        </Tabs>
      ))}
    </div>
  ),
};
