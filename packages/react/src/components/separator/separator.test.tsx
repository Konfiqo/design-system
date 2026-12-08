import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Separator } from '../../index.js';

describe('Separator', () => {
  it.each(['horizontal', 'vertical'] as const)('renders %s orientation', (orientation) => {
    const { container } = render(<Separator orientation={orientation} />);
    expect(container.firstElementChild?.getAttribute('data-orientation')).toBe(orientation);
  });

  it('is presentational by default', () => {
    const { container } = render(<Separator />);
    expect(container.firstElementChild?.getAttribute('role')).toBe('none');
  });

  it('is a separator with an orientation when not decorative', async () => {
    const { container } = render(<Separator decorative={false} orientation="vertical" />);
    const el = screen.getByRole('separator');
    expect(el.getAttribute('aria-orientation')).toBe('vertical');
    await expectNoAxeViolations(container);
  });

  it('merges className and style', () => {
    const { container } = render(<Separator className="x" style={{ margin: 1 }} />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.className).toMatch(/^ds-separator-root x$/);
    expect(el.style.margin).toBe('1px');
  });
});
