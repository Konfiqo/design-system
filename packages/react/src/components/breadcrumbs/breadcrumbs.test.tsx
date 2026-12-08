import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Breadcrumbs } from '../../index.js';

const items = [
  { label: 'Ana sayfa', href: '/' },
  { label: 'Siparişler', href: '/orders' },
  { label: 'S-1001' },
];

describe('Breadcrumbs', () => {
  it('is a named navigation with an ordered list; the last item is the current page', () => {
    render(<Breadcrumbs items={items} />);
    const nav = screen.getByRole('navigation', { name: 'Konum' });
    const list = within(nav).getByRole('list');
    expect(list.tagName).toBe('OL');
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(within(nav).getByRole('link', { name: 'Siparişler' }).getAttribute('href')).toBe(
      '/orders',
    );
    expect(within(nav).getByText('S-1001').getAttribute('aria-current')).toBe('page');
  });

  it('a last item with an href is still the current page', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'A', href: '/a' },
          { label: 'B', href: '/b' },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: 'B' }).getAttribute('aria-current')).toBe('page');
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Breadcrumbs items={items} />).container);
  });
});
