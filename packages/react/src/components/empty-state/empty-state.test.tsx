import { render, screen } from '@testing-library/react';
import { emptyStateContract } from '@konfiqo/foundations';
import { Inbox } from '@konfiqo/icons-react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Button, EmptyState } from '../../index.js';

describe('EmptyState', () => {
  it('renders title, description, icon and action', () => {
    const { container } = render(
      <EmptyState
        icon={Inbox}
        title="Sipariş yok"
        description="İlk siparişi oluşturun."
        action={<Button>Yeni sipariş</Button>}
      />,
    );
    expect(screen.getByText('Sipariş yok')).toBeTruthy();
    expect(screen.getByText('İlk siparişi oluşturun.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Yeni sipariş' })).toBeTruthy();
    expect(container.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it('sets the icon on a tile, sized by the empty state size', () => {
    const { container, rerender } = render(<EmptyState icon={Inbox} title="x" />);
    const svg = container.querySelector('svg');
    const tile = svg?.parentElement;
    expect(tile?.tagName).toBe('SPAN');
    expect(tile?.className).toContain('ds-empty-state-icon');
    expect(svg?.style.width).toBe('var(--ds-icon-size-lg)');
    rerender(<EmptyState icon={Inbox} title="x" size="sm" />);
    expect(container.querySelector('svg')?.style.width).toBe('var(--ds-icon-size-md)');
  });

  it.each(emptyStateContract.props.size.values)('size %s', (size) => {
    const { container } = render(<EmptyState title="x" size={size} />);
    expect((container.firstElementChild as HTMLElement).dataset['size']).toBe(size);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<EmptyState title="Sonuç yok" />).container);
  });
});
