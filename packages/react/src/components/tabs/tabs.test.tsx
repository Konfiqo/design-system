import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { tabsContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../index.js';

function Sample({ variant }: { variant?: 'line' | 'pill' }) {
  return (
    <Tabs defaultValue="general">
      <TabsList aria-label="Ayarlar" {...(variant ? { variant } : {})}>
        <TabsTrigger value="general">Genel</TabsTrigger>
        <TabsTrigger value="billing" disabled>
          Faturalama
        </TabsTrigger>
        <TabsTrigger value="users">Kullanıcılar</TabsTrigger>
      </TabsList>
      <TabsContent value="general">Genel içerik</TabsContent>
      <TabsContent value="billing">Faturalama içerik</TabsContent>
      <TabsContent value="users">Kullanıcı içerik</TabsContent>
    </Tabs>
  );
}

describe('Tabs', () => {
  it('selects the default tab and labels its panel by the tab', () => {
    render(<Sample />);
    const tab = screen.getByRole('tab', { name: 'Genel' });
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel', { name: 'Genel' }).textContent).toBe('Genel içerik');
  });

  it('arrow keys move between tabs, skipping disabled ones', async () => {
    render(<Sample />);
    screen.getByRole('tab', { name: 'Genel' }).focus();
    await userEvent.keyboard('{ArrowRight}');
    const users = screen.getByRole('tab', { name: 'Kullanıcılar' });
    expect(document.activeElement).toBe(users);
    expect(users.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('Kullanıcı içerik');
  });

  it('defaults to the segmented pill track; line is opt-in', () => {
    render(<Sample />);
    expect(screen.getByRole('tablist').dataset['variant']).toBe('pill');
    expect(tabsContract.props.variant.default).toBe('pill');
    expect(tabsContract.props.variant.values).toContain('line');
  });

  it.each(tabsContract.props.variant.values)('list variant %s', (variant) => {
    render(<Sample variant={variant} />);
    expect(screen.getByRole('tablist').dataset['variant']).toBe(variant);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Sample />).container);
  });
});
