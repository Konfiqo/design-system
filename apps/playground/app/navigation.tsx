'use client';

// Icons are components (functions), which cannot cross from a server component into a client
// component's props, so the sidebar that passes `icon` lives in a client module.
import { Home, Package, Settings } from '@konfiqo/icons-react';
import { Sidebar, SidebarItem, SidebarSection } from '@konfiqo/react';

export function Navigation() {
  return (
    <Sidebar label="Ana menü" header={<strong>Playground</strong>}>
      <SidebarSection title="Genel">
        <SidebarItem icon={Home} label="Panel" href="/" active />
        <SidebarItem icon={Package} label="Siparişler" href="/#orders" badge="3" />
        <SidebarItem icon={Settings} label="Ayarlar" href="/#settings" />
      </SidebarSection>
    </Sidebar>
  );
}
