import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { iconButtonContract } from '@konfiqo/foundations';
import { Trash } from '@konfiqo/icons-react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { IconButton } from '../../index.js';

describe('IconButton', () => {
  it('is named by its label and defaults to ghost md', () => {
    render(<IconButton icon={Trash} label="Sil" />);
    const el = screen.getByRole('button', { name: 'Sil' });
    expect(el.dataset).toMatchObject({ variant: 'ghost', size: 'md', iconOnly: '' });
    expect(el.getAttribute('type')).toBe('button');
  });

  it.each(iconButtonContract.props.variant.values)('variant %s', (variant) => {
    render(<IconButton icon={Trash} label="Sil" variant={variant} />);
    expect(screen.getByRole('button').dataset['variant']).toBe(variant);
  });

  it.each(iconButtonContract.props.size.values)('size %s', (size) => {
    render(<IconButton icon={Trash} label="Sil" size={size} />);
    expect(screen.getByRole('button').dataset['size']).toBe(size);
  });

  it('loading blocks activation', async () => {
    const onClick = vi.fn();
    render(<IconButton icon={Trash} label="Sil" loading onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Sil' }));
    expect(onClick).not.toHaveBeenCalled();
  });

  it('requires a label at compile time', () => {
    // @ts-expect-error label is required
    render(<IconButton icon={Trash} />);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<IconButton icon={Trash} label="Sil" />).container);
  });
});
