import { render, screen } from '@testing-library/react';
import { scrollAreaContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { ScrollArea } from '../../index.js';

describe('ScrollArea', () => {
  it('a labelled area is a focusable named region', () => {
    render(
      <ScrollArea label="Bildirimler" maxHeight="10rem">
        içerik
      </ScrollArea>,
    );
    const region = screen.getByRole('region', { name: 'Bildirimler' });
    expect(region.tabIndex).toBe(0);
    expect(region.style.maxBlockSize).toBe('10rem');
  });

  it('an unlabelled area is not a region and not focusable', () => {
    const { container } = render(<ScrollArea>içerik</ScrollArea>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.getAttribute('role')).toBeNull();
    expect(el.hasAttribute('tabindex')).toBe(false);
  });

  it.each(scrollAreaContract.props.orientation.values)('orientation %s', (orientation) => {
    const { container } = render(<ScrollArea orientation={orientation}>x</ScrollArea>);
    expect((container.firstElementChild as HTMLElement).dataset['orientation']).toBe(orientation);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<ScrollArea label="Liste">x</ScrollArea>).container);
  });
});
