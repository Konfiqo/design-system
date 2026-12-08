import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { DesignSystemProvider, Link } from '../../index.js';

describe('Link', () => {
  it('is a link to href', () => {
    render(<Link href="/orders">Orders</Link>);
    expect(screen.getByRole('link', { name: 'Orders' }).getAttribute('href')).toBe('/orders');
  });

  it('external links open safely in a new tab and say so (tr)', () => {
    render(
      <Link href="https://example.com" external>
        Docs
      </Link>,
    );
    // jsdom's name computation trims the hidden span's leading space; the text keeps it.
    const el = screen.getByRole('link', { name: /^Docs ?\(yeni sekmede açılır\)$/ });
    expect(el.textContent).toBe('Docs (yeni sekmede açılır)');
    expect(el.getAttribute('target')).toBe('_blank');
    expect(el.getAttribute('rel')).toBe('noopener noreferrer');
  });

  it('says so in English too', () => {
    render(
      <DesignSystemProvider locale="en">
        <Link href="https://example.com" external>
          Docs
        </Link>
      </DesignSystemProvider>,
    );
    expect(screen.getByRole('link', { name: /^Docs ?\(opens in a new tab\)$/ }).textContent).toBe(
      'Docs (opens in a new tab)',
    );
  });

  it('styles a child element with asChild', () => {
    render(
      <Link href="/x" asChild>
        <a href="/y">Y</a>
      </Link>,
    );
    const el = screen.getByRole('link', { name: 'Y' });
    expect(el.className).toMatch(/ds-link-root/);
  });

  it('activates with Enter', async () => {
    const onClick = vi.fn((e: { preventDefault: () => void }) => {
      e.preventDefault();
    });
    render(
      <Link href="/a" onClick={onClick}>
        A
      </Link>,
    );
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(
      render(
        <Link href="/a" external>
          A
        </Link>,
      ).container,
    );
  });
});
