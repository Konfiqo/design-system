import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { Pencil } from '@konfiqo/icons-react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import {
  Button,
  DesignSystemProvider,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../index.js';

function Menu({ onEdit = () => undefined, onDelete = () => undefined, defaultOpen = false }) {
  return (
    <DropdownMenu defaultOpen={defaultOpen}>
      <DropdownMenuTrigger asChild>
        <Button>İşlemler</Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuLabel>Sipariş</DropdownMenuLabel>
        <DropdownMenuItem startIcon={Pencil} shortcut="⌘E" onSelect={onEdit}>
          Düzenle
        </DropdownMenuItem>
        <DropdownMenuItem disabled>Kopyala</DropdownMenuItem>
        <DropdownMenuCheckboxItem checked>Arşivde göster</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem tone="danger" onSelect={onDelete}>
          Sil
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

describe('DropdownMenu', () => {
  it('opens from the keyboard, arrows skip disabled items, Enter selects and closes', async () => {
    const onDelete = vi.fn();
    render(<Menu onDelete={onDelete} />);
    const trigger = screen.getByRole('button', { name: 'İşlemler' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('menu')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: /Düzenle/ }));
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(
      screen.getByRole('menuitemcheckbox', { name: 'Arşivde göster' }),
    );
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('menuitem', { name: 'Sil' }));
    await userEvent.keyboard('{ArrowUp}{ArrowDown}{Enter}');
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('menu')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('danger items carry data-tone and items show their shortcut', () => {
    render(<Menu defaultOpen />);
    expect(screen.getByRole('menuitem', { name: 'Sil' }).dataset['tone']).toBe('danger');
    expect(screen.getByRole('menuitem', { name: /Düzenle/ }).textContent).toContain('⌘E');
    expect(screen.getByRole('menuitem', { name: 'Kopyala' }).getAttribute('aria-disabled')).toBe(
      'true',
    );
    expect(screen.getByRole('menuitemcheckbox').getAttribute('aria-checked')).toBe('true');
  });

  it('renders inside the provider portal container', () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame}>
        <Menu defaultOpen />
      </DesignSystemProvider>,
    );
    expect(within(frame).getByRole('menu')).toBeTruthy();
    frame.remove();
  });

  it('is accessible open', async () => {
    render(<Menu defaultOpen />);
    // The menu itself, not document.body: a portalled menu is outside the test page's landmarks.
    await expectNoAxeViolations(screen.getByRole('menu'));
  });
});
