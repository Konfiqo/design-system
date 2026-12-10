import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { renderToString } from 'react-dom/server';
import { Home, Package } from '@konfiqo/icons-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { srcDir } from '../../../test/css-lint.js';
import {
  AppShell,
  Breadcrumbs,
  Page,
  PageBody,
  PageHeader,
  Sidebar,
  SidebarItem,
  SidebarSection,
  TopBar,
  useIsMobile,
  useShell,
} from '../../index.js';
import { MOBILE_QUERY } from '../../internal/shell-context.js';

function Shell({ collapsed }: { collapsed?: boolean }) {
  return (
    <AppShell
      sidebar={
        <Sidebar
          label="Ana menü"
          header="Firma"
          {...(collapsed === undefined ? {} : { defaultCollapsed: collapsed })}
        >
          <SidebarSection title="Genel">
            <SidebarItem icon={Home} label="Panel" href="/" active />
            <SidebarItem icon={Package} label="Siparişler" href="/orders" badge="3" />
          </SidebarSection>
        </Sidebar>
      }
      topBar={<TopBar end={<span>Kullanıcı</span>} />}
    >
      <Page>
        <PageHeader
          title="Panel"
          breadcrumbs={
            <Breadcrumbs items={[{ label: 'Ana sayfa', href: '/' }, { label: 'Panel' }]} />
          }
        />
        <PageBody>İçerik</PageBody>
      </Page>
    </AppShell>
  );
}

function mockMobile(matches: boolean) {
  const spy = vi.spyOn(window, 'matchMedia').mockImplementation(
    (query: string) =>
      ({
        matches: query === MOBILE_QUERY ? matches : false,
        media: query,
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }) as unknown as MediaQueryList,
  );
  return () => {
    spy.mockRestore();
  };
}

let restore: (() => void) | undefined;
afterEach(() => {
  restore?.();
  restore = undefined;
});

describe('AppShell', () => {
  it('has one banner, one named navigation and one main', () => {
    render(<Shell />);
    expect(screen.getAllByRole('banner')).toHaveLength(1);
    expect(screen.getByRole('navigation', { name: 'Ana menü' })).toBeTruthy();
    expect(screen.getAllByRole('main')).toHaveLength(1);
    expect(screen.getByRole('main').querySelector('main')).toBeNull();
    expect(screen.getByRole('heading', { level: 1, name: 'Panel' })).toBeTruthy();
  });

  it('renders one hidden, fixed ambient layer behind the shell', () => {
    const { container } = render(<Shell />);
    const layers = container.querySelectorAll('[data-ambient]');
    expect(layers).toHaveLength(1);
    expect(layers[0]?.getAttribute('aria-hidden')).toBe('true');
    expect(layers[0]?.childElementCount).toBe(0);
    const css = readFileSync(join(srcDir, 'components/app-shell/app-shell.module.css'), 'utf8');
    expect(css).toMatch(/\.ambient \{\s*position: fixed;/);
    expect(css).toContain('@media (prefers-reduced-transparency: reduce), (forced-colors: active)');
  });

  it('renders no banner when topBar is omitted', () => {
    const { container } = render(<AppShell sidebar={<Sidebar label="Ana menü" />}>x</AppShell>);
    expect(screen.queryByRole('banner')).toBeNull();
    expect(container.firstElementChild?.hasAttribute('data-no-topbar')).toBe(true);
  });

  it('keeps the top bar when given', () => {
    const { container } = render(<Shell />);
    expect(screen.getAllByRole('banner')).toHaveLength(1);
    expect(container.firstElementChild?.hasAttribute('data-no-topbar')).toBe(false);
  });

  it('renders exactly one main without a top bar', () => {
    render(<AppShell sidebar={<Sidebar label="Ana menü" />}>x</AppShell>);
    expect(screen.getAllByRole('main')).toHaveLength(1);
  });

  it('zeroes the top bar height without a top bar', () => {
    const css = readFileSync(join(srcDir, 'components/app-shell/app-shell.module.css'), 'utf8');
    expect(css).toMatch(/\[data-no-topbar\]\s*\{[^}]*--ds-shell-topbar-height:\s*0px/);
  });

  it('marks the active item and shows badges', () => {
    render(<Shell />);
    const nav = screen.getByRole('navigation', { name: 'Ana menü' });
    expect(within(nav).getByRole('link', { name: 'Panel' }).getAttribute('aria-current')).toBe(
      'page',
    );
    expect(within(nav).getByRole('link', { name: /Siparişler/ }).textContent).toContain('3');
  });

  it('the sidebar trigger collapses the sidebar and keeps item names', async () => {
    render(<Shell />);
    const trigger = screen.getByRole('button', { name: 'Kenar çubuğunu aç/kapat' });
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    await userEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    const nav = screen.getByRole('navigation', { name: 'Ana menü' });
    expect(nav.closest('[data-collapsed]')).not.toBeNull();
    const item = within(nav).getByRole('link', { name: 'Siparişler' });
    item.focus();
    expect((await screen.findByRole('tooltip')).textContent).toBe('Siparişler');
  });

  it('defaultCollapsed starts collapsed', () => {
    render(<Shell collapsed />);
    expect(
      screen.getByRole('button', { name: 'Kenar çubuğunu aç/kapat' }).getAttribute('aria-expanded'),
    ).toBe('false');
  });

  it('on mobile the sidebar is a dialog that closes on Escape and on item activation', async () => {
    restore = mockMobile(true);
    render(<Shell />);
    expect(screen.queryByRole('navigation', { name: 'Ana menü' })).toBeNull();
    const trigger = screen.getByRole('button', { name: 'Kenar çubuğunu aç/kapat' });
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    await userEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Ana menü' });
    expect(within(dialog).getByRole('navigation', { name: 'Ana menü' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    await userEvent.click(trigger);
    const link = within(screen.getByRole('dialog')).getByRole('link', { name: /Siparişler/ });
    link.addEventListener('click', (e) => {
      e.preventDefault();
    });
    await userEvent.click(link);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('server-renders without touching matchMedia', () => {
    const spy = vi.spyOn(window, 'matchMedia');
    const html = renderToString(<Shell />);
    expect(spy).not.toHaveBeenCalled();
    expect(html).toContain('<main');
    spy.mockRestore();
  });

  it('useShell reports and changes state', async () => {
    function Probe() {
      const shell = useShell();
      return (
        <button
          type="button"
          data-state={JSON.stringify({
            c: shell.collapsed,
            o: shell.sidebarOpen,
            m: shell.isMobile,
          })}
          onClick={() => {
            shell.setCollapsed(true);
          }}
        >
          probe
        </button>
      );
    }
    render(
      <AppShell sidebar={<Sidebar label="m">x</Sidebar>} topBar={<TopBar />}>
        <Probe />
      </AppShell>,
    );
    const probe = screen.getByRole('button', { name: 'probe' });
    expect(JSON.parse(probe.dataset['state'] ?? '')).toEqual({ c: false, o: false, m: false });
    await userEvent.click(probe);
    expect(JSON.parse(probe.dataset['state'] ?? '')).toEqual({ c: true, o: false, m: false });
  });

  it('useIsMobile follows the shell breakpoint outside the shell too', () => {
    const spy = vi.spyOn(window, 'matchMedia').mockImplementation(
      (query: string) =>
        ({
          matches: query === '(max-width: 767.98px)',
          media: query,
          onchange: null,
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
          dispatchEvent: () => false,
        }) as unknown as MediaQueryList,
    );
    function Probe() {
      return <p>{useIsMobile() ? 'mobile' : 'desktop'}</p>;
    }
    render(<Probe />);
    expect(screen.getByText('mobile')).toBeTruthy();
    spy.mockRestore();
  });

  it('declares the shell variables from the size.shell tokens', () => {
    const css = readFileSync(join(srcDir, 'components/app-shell/app-shell.module.css'), 'utf8');
    expect(css).toContain('--ds-shell-sidebar-width: var(--ds-size-shell-sidebar)');
    expect(css).toContain('--ds-shell-topbar-height: var(--ds-size-shell-topbar)');
  });

  it('the mobile query matches the md breakpoint token', () => {
    const data = JSON.parse(
      readFileSync(join(srcDir, '../../tokens/dist/data/default.json'), 'utf8'),
    ) as { shared: Record<string, { value: { value: number; unit: string } }> };
    const md = data.shared['breakpoint.md']?.value ?? { value: 0, unit: '' };
    expect(MOBILE_QUERY).toBe(`(max-width: ${String(md.value - 0.02)}${md.unit})`);
  });

  it('only shell modules use viewport heights', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (
          entry.name.endsWith('.module.css') &&
          /\d+(d|s|l)?vh\b/.test(readFileSync(path, 'utf8'))
        ) {
          offenders.push(entry.name);
        }
      }
    };
    walk(join(srcDir, 'components'));
    expect(offenders.sort()).toEqual(['app-shell.module.css', 'page.module.css']);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Shell />).container);
  });
});
