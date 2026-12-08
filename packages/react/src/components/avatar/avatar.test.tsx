import { act, fireEvent, render, screen } from '@testing-library/react';
import { avatarContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Avatar, DesignSystemProvider } from '../../index.js';

describe('Avatar', () => {
  it('shows Turkish-aware initials from the first and last word', () => {
    render(<Avatar name="ışıl ayşe ünal" />);
    expect(screen.getByRole('img', { name: 'ışıl ayşe ünal' }).textContent).toBe('IÜ');
  });

  it('uses English casing under en', () => {
    render(
      <DesignSystemProvider locale="en">
        <Avatar name="ivy irwin" />
      </DesignSystemProvider>,
    );
    expect(screen.getByRole('img').textContent).toBe('II');
  });

  it('single word uses its first letter; empty names show nothing', () => {
    render(
      <div>
        <Avatar name="istanbul" />
        <Avatar name="   " />
      </div>,
    );
    const [a, b] = screen.getAllByRole('img');
    expect(a?.textContent).toBe('İ');
    expect(b?.textContent).toBe('');
  });

  it('falls back to initials when the image fails', () => {
    const { container } = render(<Avatar name="Ali Veli" src="https://example.invalid/a.png" />);
    const img = container.querySelector('img');
    expect(img).not.toBeNull();
    act(() => {
      if (img) fireEvent.error(img);
    });
    expect(container.querySelector('img')).toBeNull();
    expect(screen.getByRole('img', { name: 'Ali Veli' }).textContent).toBe('AV');
  });

  it.each(avatarContract.props.size.values)('size %s', (size) => {
    render(<Avatar name="A B" size={size} />);
    expect(screen.getByRole('img').dataset['size']).toBe(size);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Avatar name="Ali Veli" />).container);
  });
});
