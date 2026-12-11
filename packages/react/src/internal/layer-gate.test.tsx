import { act, render, screen, waitFor } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Button,
  DatePicker,
  DesignSystemProvider,
  Dialog,
  DialogContent,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Select,
  Tooltip,
  type LayerHost,
} from '../index.js';
import { allowConsole } from '../../test/setup.js';
import { ScreenHold } from './layer-gate.js';

/** A layer host whose `acquire` answers only when the test says so. */
function fakeHost() {
  const answers: ((granted: boolean) => void)[] = [];
  const host = {
    acquire: vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          answers.push(resolve);
        }),
    ),
    release: vi.fn(),
  } satisfies LayerHost;
  /** Answers the oldest open `acquire`. */
  const answer = async (granted: boolean) => {
    const resolve = answers.shift();
    if (!resolve) throw new Error('no acquire is waiting');
    await act(async () => {
      resolve(granted);
      await Promise.resolve();
    });
  };
  return { host, answer };
}

function Framed({ host, children }: { host: LayerHost; children: ReactNode }) {
  return <DesignSystemProvider layerHost={host}>{children}</DesignSystemProvider>;
}

describe('layer host', () => {
  it('without a layer host a dialog opens at once', async () => {
    render(<Dialog title="Sil" trigger={<Button>Aç</Button>} />);
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    expect(screen.getByRole('dialog', { name: 'Sil' })).toBeTruthy();
  });

  it('keeps a dialog closed until the host grants the screen', async () => {
    const { host, answer } = fakeHost();
    render(
      <Framed host={host}>
        <Dialog title="Sil" trigger={<Button>Aç</Button>} />
      </Framed>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    expect(host.acquire).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).toBeNull();
    await answer(true);
    expect(screen.getByRole('dialog', { name: 'Sil' })).toBeTruthy();
    expect(host.release).not.toHaveBeenCalled();
  });

  it('a denied dialog stays closed and reports onOpenChange(false)', async () => {
    const { host, answer } = fakeHost();
    const onOpenChange = vi.fn();
    render(
      <Framed host={host}>
        <Dialog title="Sil" trigger={<Button>Aç</Button>} onOpenChange={onOpenChange} />
      </Framed>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    await answer(false);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(host.release).not.toHaveBeenCalled();
    // A later request asks again.
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    expect(host.acquire).toHaveBeenCalledTimes(2);
  });

  it('a revoke closes the open layer through onOpenChange(false) and releases nothing', async () => {
    const { host, answer } = fakeHost();
    let revoke: (() => void) | undefined;
    const revocable: LayerHost = {
      ...host,
      onRevoke: (listener) => {
        revoke = listener;
        return () => {
          if (revoke === listener) revoke = undefined;
        };
      },
    };
    const onOpenChange = vi.fn();
    render(
      <Framed host={revocable}>
        <Dialog title="Sil" trigger={<Button>Aç</Button>} onOpenChange={onOpenChange} />
      </Framed>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    await answer(true);
    expect(screen.getByRole('dialog', { name: 'Sil' })).toBeTruthy();

    await act(async () => {
      revoke?.();
      await Promise.resolve();
    });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull();
    });
    expect(host.release).not.toHaveBeenCalled();

    // The host took the screen back: a new open asks it again.
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    expect(host.acquire).toHaveBeenCalledTimes(2);
  });

  it('a nested select inside an open dialog opens without a second acquire', async () => {
    const { host, answer } = fakeHost();
    render(
      <Framed host={host}>
        <Dialog title="Sipariş" trigger={<Button>Aç</Button>}>
          <Select
            aria-label="Durum"
            options={[
              { value: 'open', label: 'Açık' },
              { value: 'paid', label: 'Ödendi' },
            ]}
          />
        </Dialog>
      </Framed>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    await answer(true);
    await userEvent.click(screen.getByRole('combobox', { name: 'Durum' }));
    await waitFor(() => {
      expect(screen.getByRole('listbox')).toBeTruthy();
    });
    expect(host.acquire).toHaveBeenCalledTimes(1);
  });

  it('releases once, after the last layer closes', async () => {
    const { host, answer } = fakeHost();
    render(
      <Framed host={host}>
        <Dialog title="Sipariş" trigger={<Button>Aç</Button>}>
          <Popover>
            <PopoverTrigger asChild>
              <Button>Filtre</Button>
            </PopoverTrigger>
            <PopoverContent aria-label="Filtreler">x</PopoverContent>
          </Popover>
        </Dialog>
      </Framed>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    await answer(true);
    await userEvent.click(screen.getByRole('button', { name: 'Filtre' }));
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Filtreler' })).toBeTruthy();
    });
    // Closing the inner popover keeps the hold: the dialog is still open.
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Filtreler' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Sipariş' })).toBeTruthy();
    expect(host.release).not.toHaveBeenCalled();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => {
      expect(host.release).toHaveBeenCalledTimes(1);
    });
    expect(host.acquire).toHaveBeenCalledTimes(1);
  });

  it('popover, dropdown menu and date picker go through the gate', async () => {
    const { host, answer } = fakeHost();
    render(
      <Framed host={host}>
        <Popover>
          <PopoverTrigger asChild>
            <Button>Filtre</Button>
          </PopoverTrigger>
          <PopoverContent aria-label="Filtreler">x</PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>İşlemler</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem>Düzenle</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <DatePicker aria-label="Vade" value={null} />
      </Framed>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Filtre' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await answer(true);
    expect(screen.getByRole('dialog', { name: 'Filtreler' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => {
      expect(host.release).toHaveBeenCalledTimes(1);
    });

    // Radix menus open on pointer down, not on click.
    const menuTrigger = screen.getByRole('button', { name: 'İşlemler' });
    menuTrigger.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.queryByRole('menu')).toBeNull();
    await answer(true);
    expect(screen.getByRole('menu')).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => {
      expect(host.release).toHaveBeenCalledTimes(2);
    });

    await userEvent.click(screen.getByRole('button', { name: 'Vade' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    await answer(true);
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(host.acquire).toHaveBeenCalledTimes(3);
  });

  it('tooltips do not ask', async () => {
    const { host } = fakeHost();
    render(
      <Framed host={host}>
        <Tooltip content="Kaydet" open>
          <Button>K</Button>
        </Tooltip>
      </Framed>,
    );
    await waitFor(() => {
      expect(screen.getByRole('tooltip')).toBeTruthy();
    });
    expect(host.acquire).not.toHaveBeenCalled();
  });

  it('opens a dialog requested on the first render', async () => {
    const acquire = vi.fn(() => Promise.resolve(true));
    const host: LayerHost = { acquire, release: vi.fn() };
    function Page() {
      const [open, setOpen] = useState(true);
      return (
        <Framed host={host}>
          <Dialog open={open} onOpenChange={setOpen} title="Hoş geldiniz" />
        </Framed>
      );
    }
    render(<Page />);
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Hoş geldiniz' })).toBeTruthy();
    });
    expect(acquire).toHaveBeenCalledTimes(1);
  });

  it('a layer opening while another animates out keeps the hold', async () => {
    const { host, answer } = fakeHost();
    const hold = new ScreenHold();
    hold.setHost(host);
    const first = hold.claim();
    await answer(true);
    expect(await first).toBe(true);
    hold.enter(); // the first layer's content mounts
    hold.leave(); // its open request ends; the content is still animating out
    expect(await hold.claim()).toBe(true); // a second layer asks meanwhile
    hold.leave(); // the first layer's content unmounts
    await Promise.resolve();
    expect(host.release).not.toHaveBeenCalled();
    hold.leave(); // the second layer closes
    await Promise.resolve();
    expect(host.release).toHaveBeenCalledTimes(1);
    expect(host.acquire).toHaveBeenCalledTimes(1);
  });

  it('a refused layer that stays requested does not keep the hold', async () => {
    const { host, answer } = fakeHost();
    render(
      <Framed host={host}>
        <Dialog open title="Zorla" />
        <Popover>
          <PopoverTrigger asChild>
            <Button>Filtre</Button>
          </PopoverTrigger>
          <PopoverContent aria-label="Filtreler">x</PopoverContent>
        </Popover>
      </Framed>,
    );
    await waitFor(() => {
      expect(host.acquire).toHaveBeenCalledTimes(1);
    });
    await answer(false);
    expect(screen.queryByRole('dialog')).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Filtre' }));
    expect(host.acquire).toHaveBeenCalledTimes(2);
    await answer(true);
    expect(screen.getByRole('dialog', { name: 'Filtreler' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    await waitFor(() => {
      expect(host.release).toHaveBeenCalledTimes(1);
    });
  });

  it('a forceMount popover or menu gives its hold back when it closes', async () => {
    const { host, answer } = fakeHost();
    render(
      <Framed host={host}>
        <Popover>
          <PopoverTrigger asChild>
            <Button>Filtre</Button>
          </PopoverTrigger>
          <PopoverContent forceMount aria-label="Filtreler">
            x
          </PopoverContent>
        </Popover>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button>İşlemler</Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent forceMount>
            <DropdownMenuItem>Düzenle</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Framed>,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Filtre' }));
    await answer(true);
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Filtreler' })).toBeTruthy();
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => {
      expect(host.release).toHaveBeenCalledTimes(1);
    });

    const menuTrigger = screen.getByRole('button', { name: 'İşlemler' });
    menuTrigger.focus();
    await userEvent.keyboard('{Enter}');
    await answer(true);
    await waitFor(() => {
      expect(screen.getByRole('menu')).toBeTruthy();
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => {
      expect(host.release).toHaveBeenCalledTimes(2);
    });
    expect(host.acquire).toHaveBeenCalledTimes(2);
  });

  /* eslint-disable @typescript-eslint/no-deprecated -- the legacy DialogContent takes forceMount */
  it('a forceMount legacy dialog gives its hold back when it closes', async () => {
    allowConsole(/is deprecated/);
    const { host, answer } = fakeHost();
    render(
      <Framed host={host}>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Aç</Button>
          </DialogTrigger>
          <DialogContent forceMount aria-label="Eski">
            x
          </DialogContent>
        </Dialog>
      </Framed>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Aç' }));
    await answer(true);
    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Eski' })).toBeTruthy();
    });
    await userEvent.keyboard('{Escape}');
    await waitFor(() => {
      expect(host.release).toHaveBeenCalledTimes(1);
    });
  });
  /* eslint-enable @typescript-eslint/no-deprecated */
});
