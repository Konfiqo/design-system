import type { Meta, StoryObj } from '@storybook/react';
import { Home, Package, Settings, Users } from '@konfiqo/icons-react';
import { Avatar } from '../avatar/avatar.js';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs.js';
import { Button } from '../button/button.js';
import { Card, CardBody } from '../card/card.js';
import { Page, PageBody, PageHeader } from '../page/page.js';
import { ScrollArea } from '../scroll-area/scroll-area.js';
import { Sidebar, SidebarItem, SidebarSection } from '../sidebar/sidebar.js';
import { TopBar } from '../top-bar/top-bar.js';
import { AppShell } from './app-shell.js';

const sidebar = (
  <Sidebar
    label="Ana menü"
    header={<strong>Firma</strong>}
    footer={<SidebarItem icon={Settings} label="Ayarlar" href="#settings" />}
  >
    <SidebarSection title="Genel">
      <SidebarItem icon={Home} label="Panel" href="#home" active />
      <SidebarItem icon={Package} label="Siparişler" href="#orders" badge="12" />
    </SidebarSection>
    <SidebarSection title="Ekip">
      <SidebarItem icon={Users} label="Kullanıcılar" href="#users" />
    </SidebarSection>
  </Sidebar>
);

const meta = {
  title: 'Shell/AppShell',
  component: AppShell,
  parameters: { layout: 'fullscreen' },
  args: {
    sidebar,
    topBar: (
      <TopBar
        start={<Breadcrumbs items={[{ label: 'Panel' }]} />}
        end={<Avatar name="Ayşe Yılmaz" size="sm" />}
      />
    ),
  },
} satisfies Meta<typeof AppShell>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Flow: Story = {
  args: {
    children: (
      <Page>
        <PageHeader
          eyebrow="Satış"
          title="Panel"
          description="Bugünün özeti"
          actions={<Button>Yeni sipariş</Button>}
        />
        <PageBody>
          {Array.from({ length: 12 }, (_, i) => (
            <Card key={i} style={{ marginBlockEnd: 16 }}>
              <CardBody>Kart {i + 1}</CardBody>
            </Card>
          ))}
        </PageBody>
      </Page>
    ),
  },
};

/** No top bar: the sidebar trigger sits in the sidebar header; fill pages size against 0. */
export const NoTopBar: Story = {
  args: {
    topBar: undefined,
    children: (
      <Page>
        <PageHeader title="Panel" />
        <PageBody>İçerik</PageBody>
      </Page>
    ),
  },
};

export const Fill: Story = {
  args: {
    children: (
      <Page layout="fill" width="full">
        <PageHeader title="Düzenleyici" />
        <PageBody style={{ flexDirection: 'row', gap: 16 }}>
          <ScrollArea label="Bileşenler" style={{ flex: '0 0 16rem' }}>
            {Array.from({ length: 40 }, (_, i) => (
              <p key={i}>Bileşen {i + 1}</p>
            ))}
          </ScrollArea>
          <ScrollArea label="Tuval" style={{ flex: 1 }}>
            {Array.from({ length: 60 }, (_, i) => (
              <p key={i}>Satır {i + 1}</p>
            ))}
          </ScrollArea>
        </PageBody>
      </Page>
    ),
  },
};
