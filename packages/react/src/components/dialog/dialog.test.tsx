import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { dialogContract } from '@konfiqo/foundations';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import {
  Button,
  DesignSystemProvider,
  Dialog,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../index.js';

describe('Dialog', () => {
  it('is a labelled, described modal; focus moves in and returns to the trigger on Escape', async () => {
    render(
      <Dialog
        title="Siparişi sil"
        description="Bu işlem geri alınamaz."
        trigger={<Button>Sil</Button>}
      >
        <input aria-label="Onay" />
      </Dialog>,
    );
    const trigger = screen.getByRole('button', { name: 'Sil' });
    await userEvent.click(trigger);
    const dialog = screen.getByRole('dialog', { name: 'Siparişi sil' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(screen.getByText('Bu işlem geri alınamaz.').id).toBe(
      dialog.getAttribute('aria-describedby'),
    );
    expect(dialog.contains(document.activeElement)).toBe(true);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('without a trigger prop, focus returns to the element that opened it', async () => {
    function Confirm() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button
            onClick={() => {
              setOpen(true);
            }}
          >
            Sil
          </Button>
          <Dialog open={open} onOpenChange={setOpen} title="Emin misiniz?" />
        </>
      );
    }
    render(<Confirm />);
    const opener = screen.getByRole('button', { name: 'Sil' });
    await userEvent.click(opener);
    expect(screen.getByRole('dialog')).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('the close button is named and closes it', async () => {
    render(<Dialog title="T" defaultOpen />);
    await userEvent.click(screen.getByRole('button', { name: 'Kapat' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('dismissible={false} has no close button and ignores Escape', async () => {
    render(
      <Dialog title="Zorunlu" dismissible={false} defaultOpen footer={<Button>Tamam</Button>} />,
    );
    expect(screen.queryByRole('button', { name: 'Kapat' })).toBeNull();
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it.each(dialogContract.props.size.values)('size %s', (size) => {
    render(<Dialog title="T" size={size} defaultOpen />);
    expect(screen.getByRole('dialog').dataset['size']).toBe(size);
  });

  it('Escape closes a popover inside it first, then the dialog', async () => {
    render(
      <Dialog title="Filtre" defaultOpen>
        <Popover>
          <PopoverTrigger asChild>
            <Button>Seçenekler</Button>
          </PopoverTrigger>
          <PopoverContent aria-label="Seçenek listesi">x</PopoverContent>
        </Popover>
      </Dialog>,
    );
    const popTrigger = screen.getByRole('button', { name: 'Seçenekler' });
    await userEvent.click(popTrigger);
    expect(screen.getByRole('dialog', { name: 'Seçenek listesi' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Seçenek listesi' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Filtre' })).toBeTruthy();
    expect(document.activeElement).toBe(popTrigger);
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders inside the provider portal container', () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame} locale="en">
        <Dialog title="T" defaultOpen />
      </DesignSystemProvider>,
    );
    expect(within(frame).getByRole('dialog')).toBeTruthy();
    expect(within(frame).getByRole('button', { name: 'Close' })).toBeTruthy();
    frame.remove();
  });

  it('is accessible open', async () => {
    render(
      <Dialog title="Başlık" description="Açıklama" defaultOpen footer={<Button>Tamam</Button>} />,
    );
    await expectNoAxeViolations(document.body);
  });
});
