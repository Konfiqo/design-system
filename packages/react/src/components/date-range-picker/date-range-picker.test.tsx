import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { DateRangePicker, type DateRange } from '../../index.js';

const day = (iso: string) => {
  const button = document.querySelector<HTMLButtonElement>(`[data-day="${iso}"] button`);
  if (!button) throw new Error(`no day button for ${iso}`);
  return button;
};

function Controlled({ onChange }: { onChange: (r: DateRange) => void }) {
  const [value, setValue] = useState<DateRange>({ from: '2026-03-15', to: null });
  return (
    <DateRangePicker
      aria-label="Dönem"
      value={value}
      onValueChange={(r) => {
        setValue(r);
        onChange(r);
      }}
    />
  );
}

describe('DateRangePicker', () => {
  it('shows both ends formatted', () => {
    render(<DateRangePicker aria-label="Dönem" value={{ from: '2026-03-01', to: '2026-03-31' }} />);
    expect(screen.getByRole('button', { name: 'Dönem' }).textContent).toContain(
      '01.03.2026 – 31.03.2026',
    );
  });

  it('picking an end before the start swaps them and closes', async () => {
    const onChange = vi.fn();
    render(<Controlled onChange={onChange} />);
    await userEvent.click(screen.getByRole('button', { name: 'Dönem' }));
    await userEvent.click(day('2026-03-05'));
    expect(onChange).toHaveBeenLastCalledWith({ from: '2026-03-05', to: '2026-03-15' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('a click after a complete range starts a new one', async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Dönem"
        value={{ from: '2026-03-01', to: '2026-03-31' }}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Dönem' }));
    await userEvent.click(day('2026-03-10'));
    expect(onValueChange).toHaveBeenLastCalledWith({ from: '2026-03-10', to: null });
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('clear reports an empty range', async () => {
    const onValueChange = vi.fn();
    render(
      <DateRangePicker
        aria-label="Dönem"
        value={{ from: '2026-03-01', to: '2026-03-31' }}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Temizle' }));
    expect(onValueChange).toHaveBeenCalledWith({ from: null, to: null });
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(
      render(<DateRangePicker aria-label="Dönem" value={{ from: null, to: null }} />).container,
    );
  });
});
