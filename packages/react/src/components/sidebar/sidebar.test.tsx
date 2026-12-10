import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Home, Package, Users } from '@konfiqo/icons-react';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { AppShell, Sidebar, SidebarGroup, SidebarItem, TopBar } from '../../index.js';
import { MOBILE_QUERY } from '../../internal/shell-context.js';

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

function Shell({ collapsed = false, children }: { collapsed?: boolean; children: ReactNode }) {
  return (
    <AppShell
      sidebar={
        <Sidebar label="Ana menü" defaultCollapsed={collapsed}>
          {children}
        </Sidebar>
      }
    >
      <p>Sayfa</p>
    </AppShell>
  );
}

/** HR › Payroll › Runs, plus a sibling Sales group. */
function Tree({ hrActive = false }: { hrActive?: boolean }) {
  return (
    <>
      <SidebarItem icon={Home} label="Panel" href="#home" />
      <SidebarGroup icon={Users} label="İK" active={hrActive} defaultOpen>
        <SidebarItem label="Personel" href="#staff" />
        <SidebarGroup label="Bordro" defaultOpen active={hrActive}>
          <SidebarItem label="Bordro çalıştırmaları" href="#runs" active={hrActive} />
        </SidebarGroup>
      </SidebarGroup>
      <SidebarGroup icon={Package} label="Satış">
        <SidebarItem label="Siparişler" href="#orders" />
      </SidebarGroup>
    </>
  );
}

describe('SidebarGroup', () => {
  it('toggles a group by mouse and keyboard', async () => {
    const user = userEvent.setup();
    render(
      <Shell>
        <Tree />
      </Shell>,
    );
    const sales = screen.getByRole('button', { name: 'Satış' });
    expect(sales.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Siparişler' })).toBeNull();
    await user.click(sales);
    expect(sales.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('link', { name: 'Siparişler' })).toBeTruthy();
    sales.focus();
    await user.keyboard('{Enter}');
    expect(sales.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('link', { name: 'Siparişler' })).toBeNull();
  });

  it('renders three levels with indentation', () => {
    render(
      <Shell>
        <Tree />
      </Shell>,
    );
    const hr = screen.getByRole('group', { name: 'İK' });
    const payroll = within(hr).getByRole('group', { name: 'Bordro' });
    const runs = within(payroll).getByRole('link', { name: 'Bordro çalıştırmaları' });
    expect(runs.style.getPropertyValue('--_depth')).toBe('2');
    expect(screen.getByRole('link', { name: 'Personel' }).style.getPropertyValue('--_depth')).toBe(
      '1',
    );
  });

  it('defaultOpen shows children; controlled open asks instead of opening', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <Shell>
        <SidebarGroup label="Açık" defaultOpen>
          <SidebarItem label="Bir" href="#1" />
        </SidebarGroup>
        <SidebarGroup label="Kontrollü" open={false} onOpenChange={onOpenChange}>
          <SidebarItem label="İki" href="#2" />
        </SidebarGroup>
      </Shell>,
    );
    expect(screen.getByRole('link', { name: 'Bir' })).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Kontrollü' }));
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('link', { name: 'İki' })).toBeNull();
  });

  it('marks the trail on the trigger only for active groups', () => {
    render(
      <Shell>
        <Tree hrActive />
      </Shell>,
    );
    expect(screen.getByRole('button', { name: 'İK' }).hasAttribute('data-active')).toBe(true);
    expect(screen.getByRole('button', { name: 'Satış' }).hasAttribute('data-active')).toBe(false);
  });

  it('styles an expanded group on the trail apart from the current page', () => {
    render(
      <Shell>
        <Tree hrActive />
      </Shell>,
    );
    const hr = screen.getByRole('button', { name: 'İK' });
    expect(hr.hasAttribute('data-trail')).toBe(true);
    const page = screen.getByRole('link', { name: 'Bordro çalıştırmaları' });
    expect(page.hasAttribute('data-trail')).toBe(false);
    expect(screen.getByRole('button', { name: 'Satış' }).hasAttribute('data-trail')).toBe(false);
    const css = readFileSync(join(import.meta.dirname, 'sidebar.module.css'), 'utf8');
    const trail = /&\[data-trail\]\s*\{([^}]*)\}/.exec(css)?.[1] ?? '';
    expect(trail).toContain('background-color: transparent');
    expect(trail).not.toContain('--ds-sidebar-primary');
  });

  it('keeps the strong mark on the icon strip, where the trigger is the only trace', () => {
    render(
      <Shell collapsed>
        <Tree hrActive />
      </Shell>,
    );
    expect(screen.getByRole('button', { name: 'İK' }).hasAttribute('data-trail')).toBe(false);
  });

  it('gives nested rows their full label as a title', () => {
    render(
      <Shell>
        <Tree />
      </Shell>,
    );
    expect(screen.getByRole('link', { name: 'Personel' }).getAttribute('title')).toBe('Personel');
    expect(screen.getByRole('link', { name: 'Panel' }).hasAttribute('title')).toBe(false);
    expect(screen.getByRole('button', { name: 'Bordro' }).getAttribute('title')).toBe('Bordro');
    expect(screen.getByRole('button', { name: 'İK' }).hasAttribute('title')).toBe(false);
  });

  describe('collapsed', () => {
    it('opens a flyout listing the children', async () => {
      const user = userEvent.setup();
      render(
        <Shell collapsed>
          <Tree />
        </Shell>,
      );
      await user.click(screen.getByRole('button', { name: 'Satış' }));
      const flyout = screen.getByRole('dialog', { name: 'Satış' });
      expect(within(flyout).getByRole('link', { name: 'Siparişler' })).toBeTruthy();
    });

    it('lists a nested group as a labelled section in the flyout', async () => {
      const user = userEvent.setup();
      render(
        <Shell collapsed>
          <Tree />
        </Shell>,
      );
      await user.click(screen.getByRole('button', { name: 'İK' }));
      const flyout = screen.getByRole('dialog', { name: 'İK' });
      const payroll = within(flyout).getByRole('group', { name: 'Bordro' });
      expect(within(payroll).getByRole('link', { name: 'Bordro çalıştırmaları' })).toBeTruthy();
      expect(within(flyout).queryByRole('button', { name: 'Bordro' })).toBeNull();
    });

    it('closes the flyout when an item is activated', async () => {
      const user = userEvent.setup();
      render(
        <Shell collapsed>
          <Tree />
        </Shell>,
      );
      await user.click(screen.getByRole('button', { name: 'Satış' }));
      await user.click(screen.getByRole('link', { name: 'Siparişler' }));
      expect(screen.queryByRole('dialog', { name: 'Satış' })).toBeNull();
    });

    it('marks an active group in the icon strip', () => {
      render(
        <Shell collapsed>
          <Tree hrActive />
        </Shell>,
      );
      expect(screen.getByRole('button', { name: 'İK' }).hasAttribute('data-active')).toBe(true);
      expect(screen.getByRole('button', { name: 'Satış' }).hasAttribute('data-active')).toBe(false);
    });
  });

  it('closes the mobile sheet from a nested item', async () => {
    restore = mockMobile(true);
    const user = userEvent.setup();
    render(
      <AppShell
        sidebar={
          <Sidebar label="Ana menü">
            <Tree />
          </Sidebar>
        }
        topBar={<TopBar />}
      >
        <p>Sayfa</p>
      </AppShell>,
    );
    await user.click(screen.getByRole('button', { name: 'Kenar çubuğunu aç/kapat' }));
    const sheet = screen.getByRole('dialog', { name: 'Ana menü' });
    const link = within(sheet).getByRole('link', { name: 'Bordro çalıştırmaları' });
    link.addEventListener('click', (e) => {
      e.preventDefault();
    });
    await user.click(link);
    expect(screen.queryByRole('dialog', { name: 'Ana menü' })).toBeNull();
  });

  it('is accessible expanded and collapsed', async () => {
    const { container, unmount } = render(
      <Shell>
        <Tree hrActive />
      </Shell>,
    );
    await expectNoAxeViolations(container);
    unmount();
    const collapsed = render(
      <Shell collapsed>
        <Tree hrActive />
      </Shell>,
    );
    await expectNoAxeViolations(collapsed.container);
  });
});

describe('Sidebar width', () => {
  // The shell learns the sidebar's state from an effect, after the first paint. A width taken
  // from the shell would paint a persisted collapsed sidebar at full width and then animate it
  // to the rail on every load; the sidebar's own `data-collapsed` is right from its first render.
  const css = (file: string) => readFileSync(join(import.meta.dirname, file), 'utf8');

  it('a collapsed sidebar takes the rail width from its own state, not the shell', () => {
    const collapsed =
      /&\[data-collapsed\]\s*\{([^}]*)\}/.exec(css('sidebar.module.css'))?.[1] ?? '';
    expect(collapsed).toContain('inline-size: var(--ds-size-shell-sidebar-collapsed)');
    expect(collapsed).not.toContain('--ds-shell-sidebar-width');
  });

  it("the shell's sidebar column follows the sidebar's width", () => {
    const shell = css('../app-shell/app-shell.module.css');
    expect(shell).toMatch(/grid-template-columns:\s*auto minmax\(0, 1fr\)/);
  });
});

describe('Sidebar text colours', () => {
  // A preset may paint the sidebar dark on a light page (midnight-ocean, corporate-blue): text on
  // the sidebar must follow the sidebar's own foreground, never the page's text colours.
  const css = readFileSync(join(import.meta.dirname, 'sidebar.module.css'), 'utf8');
  const page = /var\(--ds-color-text-(default|muted)\)/;

  it('no sidebar text takes a page text colour', () => {
    expect(css).not.toMatch(page);
  });

  it('the header and section titles use the sidebar foreground', () => {
    const block = (selector: string) =>
      new RegExp(`\\${selector}\\s*\\{([^}]*)`).exec(css)?.[1] ?? '';
    expect(block('.header')).toContain('var(--ds-sidebar-foreground)');
    expect(block('.sectionTitle')).toContain('var(--ds-sidebar-foreground)');
  });
});
