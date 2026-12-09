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

  it('has a round close button named "Kapat" in the header, after the title, and a footer', async () => {
    render(
      <Sheet title="Gümüş" footer={<Button>Kaydet</Button>} defaultOpen>
        detay
      </Sheet>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Gümüş' });
    const close = within(dialog).getByRole('button', { name: 'Kapat' });
    expect(close.dataset['iconOnly']).toBe('');
    expect(close.dataset['size']).toBe('md');
    const title = within(dialog).getByRole('heading', { name: 'Gümüş' });
    expect(title.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    // The footer follows the scrolling body, so its actions stay visible.
    const save = within(dialog).getByRole('button', { name: 'Kaydet' });
    expect(screen.getByText('detay').compareDocumentPosition(save)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
    await userEvent.click(close);
    expect(screen.queryByRole('dialog')).toBeNull();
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
