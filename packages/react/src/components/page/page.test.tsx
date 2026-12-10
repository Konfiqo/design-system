import { render, screen } from '@testing-library/react';
import { pageContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Button, Page, PageBody, PageHeader } from '../../index.js';

describe('Page', () => {
  it.each(pageContract.props.layout.values)('layout %s', (layout) => {
    const { container } = render(<Page layout={layout} />);
    expect((container.firstElementChild as HTMLElement).dataset['layout']).toBe(layout);
  });

  it.each(pageContract.props.width.values)('width %s', (width) => {
    const { container } = render(<Page width={width} />);
    expect((container.firstElementChild as HTMLElement).dataset['width']).toBe(width);
  });

  it('header renders an h1, description and actions; body renders children', () => {
    render(
      <Page>
        <PageHeader title="Siparişler" description="Tüm kanallar" actions={<Button>Yeni</Button>} />
        <PageBody>liste</PageBody>
      </Page>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Siparişler' })).toBeTruthy();
    expect(screen.getByText('Tüm kanallar')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Yeni' })).toBeTruthy();
    expect(screen.getByText('liste')).toBeTruthy();
  });

  it('renders the eyebrow above the title when given, and nothing extra without it', () => {
    const { container, rerender } = render(<PageHeader eyebrow="Sadakat" title="Seviyeler" />);
    const title = screen.getByRole('heading', { level: 1, name: 'Seviyeler' });
    const eyebrow = screen.getByText('Sadakat');
    expect(eyebrow.tagName).toBe('P');
    expect(eyebrow.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The eyebrow is not part of the heading's accessible name.
    expect(title.textContent).toBe('Seviyeler');
    rerender(<PageHeader title="Seviyeler" />);
    expect(screen.queryByText('Sadakat')).toBeNull();
    expect(container.querySelectorAll('p')).toHaveLength(0);
  });

  it('never renders a main landmark', () => {
    render(
      <Page>
        <PageBody>x</PageBody>
      </Page>,
    );
    expect(screen.queryByRole('main')).toBeNull();
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(
      render(
        <Page>
          <PageHeader title="T" />
        </Page>,
      ).container,
    );
  });
});
