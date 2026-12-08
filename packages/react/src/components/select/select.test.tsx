import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { selectContract } from '@konfiqo/foundations';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { DesignSystemProvider, Field, Select } from '../../index.js';

const options = [
  { value: 'open', label: 'Açık' },
  { value: 'paid', label: 'Ödendi' },
  { value: 'void', label: 'İptal', disabled: true },
  { value: 'pending', label: 'Bekliyor' },
];

function Controlled() {
  const [value, setValue] = useState('open');
  return <Select aria-label="c" options={options} value={value} onValueChange={setValue} />;
}

describe('Select', () => {
  it('shows the placeholder while empty', () => {
    render(<Select aria-label="Durum" options={options} placeholder="Seçin" />);
    expect(screen.getByRole('combobox', { name: 'Durum' }).textContent).toContain('Seçin');
  });

  it('opens with Enter, selects with typeahead + Enter, and returns focus', async () => {
    const onValueChange = vi.fn();
    render(<Select aria-label="Durum" options={options} onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox', { name: 'Durum' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    expect(screen.getByRole('listbox')).toBeTruthy();
    await userEvent.keyboard('Ö');
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenCalledWith('paid');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it('Escape closes without selecting and returns focus to the trigger', async () => {
    const onValueChange = vi.fn();
    render(<Select aria-label="Durum" options={options} onValueChange={onValueChange} />);
    const trigger = screen.getByRole('combobox');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('listbox')).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('disabled options are not selectable', () => {
    render(<Select aria-label="Durum" options={options} defaultOpen />);
    expect(screen.getByRole('option', { name: 'İptal' }).getAttribute('aria-disabled')).toBe(
      'true',
    );
  });

  it('renders the list inside the provider portal container', () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame}>
        <Select aria-label="Durum" options={options} defaultOpen />
      </DesignSystemProvider>,
    );
    expect(within(frame).getByRole('listbox')).toBeTruthy();
    frame.remove();
  });

  it('supports groups', () => {
    render(
      <Select
        aria-label="Şehir"
        defaultOpen
        groups={[
          { label: 'Marmara', options: [{ value: 'ist', label: 'İstanbul' }] },
          { label: 'Ege', options: [{ value: 'izm', label: 'İzmir' }] },
        ]}
      />,
    );
    expect(screen.getByRole('group', { name: 'Marmara' })).toBeTruthy();
    expect(screen.getByRole('option', { name: 'İzmir' })).toBeTruthy();
  });

  it.each(selectContract.props.size.values)('size %s', (size) => {
    render(<Select aria-label="s" options={options} size={size} />);
    expect(screen.getByRole('combobox').dataset['size']).toBe(size);
  });

  it('works controlled and uncontrolled', () => {
    render(
      <div>
        <Controlled />
        <Select aria-label="u" options={options} defaultValue="paid" />
      </div>,
    );
    expect(screen.getByRole('combobox', { name: 'c' }).textContent).toContain('Açık');
    expect(screen.getByRole('combobox', { name: 'u' }).textContent).toContain('Ödendi');
  });

  it('takes its name and invalid state from a Field', () => {
    render(
      <Field label="Durum" error="Gerekli">
        <Select options={options} />
      </Field>,
    );
    expect(screen.getByRole('combobox', { name: 'Durum' }).getAttribute('aria-invalid')).toBe(
      'true',
    );
  });

  it('is accessible closed', async () => {
    await expectNoAxeViolations(
      render(<Select aria-label="a" options={options} placeholder="Seçin" />).container,
    );
  });
});
