import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { sheetContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Button, DesignSystemProvider, Sheet } from '../../index.js';

describe('Sheet', () => {
  it('is a modal dialog that returns focus to its trigger', async () => {
    render(
      <Sheet title="Müşteri" trigger={<Button>Aç</Button>}>
        detay
      </Sheet>,
    );
    const trigger = screen.getByRole('button', { name: 'Aç' });
    await userEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Müşteri' }).getAttribute('aria-modal')).toBe('true');
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it.each(sheetContract.props.side.values)('side %s', (side) => {
    render(<Sheet title="T" side={side} defaultOpen />);
    expect(screen.getByRole('dialog').dataset['side']).toBe(side);
  });

  it.each(sheetContract.props.size.values)('size %s', (size) => {
    render(<Sheet title="T" size={size} defaultOpen />);
    expect(screen.getByRole('dialog').dataset['size']).toBe(size);
  });

  it('dismissible={false} ignores Escape', async () => {
    render(<Sheet title="T" dismissible={false} defaultOpen />);
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('renders inside the provider portal container', () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame}>
        <Sheet title="T" defaultOpen />
      </DesignSystemProvider>,
    );
    expect(within(frame).getByRole('dialog')).toBeTruthy();
    frame.remove();
  });

  it('is accessible open', async () => {
    render(<Sheet title="Başlık" defaultOpen />);
    await expectNoAxeViolations(document.body);
  });
});
