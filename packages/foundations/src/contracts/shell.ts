import { defineContract } from '../contract.js';

export const appShellContract = defineContract({
  name: 'AppShell',
  description:
    'Page frame: sidebar, top bar and the one <main>. The document scrolls the page; the sidebar scrolls on its own. Give html and body min-height: 100%.',
  props: {
    sidebar: { type: 'node', required: true, description: 'A Sidebar.' },
    topBar: {
      type: 'node',
      description: 'A TopBar. Leave it out for no top bar (its height variable is then 0).',
    },
    children: { type: 'node', description: 'The page (usually a Page).' },
  },
  example:
    '<AppShell sidebar={<Sidebar label="Ana menü">…</Sidebar>} topBar={<TopBar />}><Page>…</Page></AppShell>',
});

export const sidebarContract = defineContract({
  name: 'Sidebar',
  description:
    'Main navigation; collapses to icons on desktop and becomes a sheet below the md breakpoint.',
  parts: ['SidebarSection', 'SidebarGroup', 'SidebarItem', 'SidebarTrigger'],
  props: {
    label: { type: 'string', required: true, description: 'Navigation landmark name.' },
    header: { type: 'node', description: 'Top area (logo, workspace switcher).' },
    footer: { type: 'node', description: 'Bottom area (user, settings).' },
    collapsed: { type: 'boolean', description: 'Controlled collapsed state (desktop).' },
    defaultCollapsed: { type: 'boolean', default: false, description: 'Initial collapsed state.' },
    onCollapsedChange: { type: 'function', description: 'Called with the new collapsed state.' },
    active: {
      type: 'boolean',
      default: false,
      description: 'SidebarItem: the current page (aria-current).',
    },
    icon: { type: 'icon', description: 'SidebarItem icon (shown alone when collapsed).' },
    badge: { type: 'node', description: 'SidebarItem or SidebarGroup count or status.' },
    open: { type: 'boolean', description: 'SidebarGroup: controlled open state.' },
    defaultOpen: {
      type: 'boolean',
      default: false,
      description: 'SidebarGroup: initially open.',
    },
    onOpenChange: {
      type: 'function',
      description: 'SidebarGroup: called with the new open state.',
    },
  },
  example:
    '<Sidebar label="Ana menü"><SidebarSection title="Satış"><SidebarItem icon={Package} label="Siparişler" href="/orders" /></SidebarSection></Sidebar>',
});

export const topBarContract = defineContract({
  name: 'TopBar',
  description: 'The banner above the page; starts with the sidebar trigger.',
  props: {
    start: { type: 'node', description: 'After the sidebar trigger (breadcrumbs, title).' },
    center: { type: 'node', description: 'Middle (search, command palette).' },
    end: { type: 'node', description: 'End (theme toggle, user menu).' },
  },
  example: '<TopBar start={<Breadcrumbs items={crumbs} />} end={<UserMenu />} />',
});

export const breadcrumbsContract = defineContract({
  name: 'Breadcrumbs',
  description: 'Where the page sits; the last item is the current page.',
  props: {
    items: {
      type: 'array',
      required: true,
      description: '{ label, href? }[] from the root to this page.',
    },
  },
  example:
    '<Breadcrumbs items={[{ label: "Siparişler", href: "/orders" }, { label: "S-1001" }]} />',
});

export const pageContract = defineContract({
  name: 'Page',
  description:
    'A page inside the shell. `fill` sizes the body to the remaining viewport for editors and builders.',
  parts: ['PageHeader', 'PageBody'],
  props: {
    layout: {
      values: ['flow', 'fill'],
      default: 'flow',
      description: 'flow: the document scrolls; fill: panes scroll.',
    },
    width: {
      values: ['default', 'narrow', 'wide', 'full'],
      default: 'default',
      description: 'Maximum content width.',
    },
    title: { type: 'node', required: true, description: 'PageHeader: the h1.' },
    eyebrow: { type: 'node', description: 'PageHeader: short section name above the title.' },
    description: { type: 'node', description: 'PageHeader: text under the title.' },
    actions: { type: 'node', description: 'PageHeader: buttons at the end.' },
    breadcrumbs: { type: 'node', description: 'PageHeader: Breadcrumbs above the title.' },
  },
  example:
    '<Page><PageHeader eyebrow="Satış" title="Siparişler" actions={<Button>Yeni</Button>} /><PageBody>…</PageBody></Page>',
});
