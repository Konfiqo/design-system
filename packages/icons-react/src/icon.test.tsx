import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { Icon, Search } from './index.js';

afterEach(cleanup);

describe('Icon', () => {
  it('is hidden from assistive technology without a label', () => {
    const { container } = render(<Icon icon={Search} />);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('role')).toBeNull();
  });

  it('is an image named by its label', () => {
    render(<Icon icon={Search} label="Ara" />);
    expect(screen.getByRole('img', { name: 'Ara' })).toBeTruthy();
  });

  it.each(['xs', 'sm', 'md', 'lg'] as const)('sizes %s from the icon-size token', (size) => {
    const { container } = render(<Icon icon={Search} size={size} />);
    const svg = container.querySelector('svg');
    expect(svg?.style.width).toBe(`var(--ds-icon-size-${size})`);
    expect(svg?.style.height).toBe(`var(--ds-icon-size-${size})`);
    expect(svg?.getAttribute('stroke')).toBe('currentColor');
  });

  it('defaults to md', () => {
    const { container } = render(<Icon icon={Search} />);
    expect(container.querySelector('svg')?.style.width).toBe('var(--ds-icon-size-md)');
  });

  it("the package's Icon is ours, not Lucide's", () => {
    expect(Icon.displayName).toBe('Icon');
  });
});
