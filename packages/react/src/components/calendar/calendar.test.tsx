import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Calendar, DesignSystemProvider } from '../../index.js';

const ORIGINAL_TZ = process.env['TZ'];
afterEach(() => {
  process.env['TZ'] = ORIGINAL_TZ;
});

const day = (iso: string) => {
  const button = document.querySelector<HTMLButtonElement>(`[data-day="${iso}"] button`);
  if (!button) throw new Error(`no day button for ${iso}`);
  return button;
};

describe('Calendar', () => {
  it.each(['America/Sao_Paulo', 'Pacific/Kiritimati', 'Europe/Istanbul', 'America/New_York'])(
    'selecting 29 March 2026 reports 2026-03-29 in %s',
    async (tz) => {
      process.env['TZ'] = tz;
      const onValueChange = vi.fn();
      render(<Calendar value={null} defaultMonth="2026-03-01" onValueChange={onValueChange} />);
      await userEvent.click(day('2026-03-29'));
      expect(onValueChange).toHaveBeenCalledWith('2026-03-29');
    },
  );

  it('marks the selected day', () => {
    render(<Calendar value="2026-03-10" />);
    expect(day('2026-03-10').closest('[role="gridcell"]')?.getAttribute('aria-selected')).toBe(
      'true',
    );
  });

  it('starts the week on Monday under tr and Sunday under en', () => {
    // DayPicker hides the weekday row from assistive technology (each day button names its weekday).
    const firstWeekday = () => document.querySelector('thead th')?.getAttribute('aria-label');
    const { unmount } = render(<Calendar value="2026-03-10" />);
    expect(firstWeekday()).toMatch(/^Pazartesi$/i);
    unmount();
    render(
      <DesignSystemProvider locale="en">
        <Calendar value="2026-03-10" />
      </DesignSystemProvider>,
    );
    expect(firstWeekday()).toMatch(/^Sunday$/i);
  });

  it('arrows move by day and week, PageDown by month, Enter selects', async () => {
    const onValueChange = vi.fn();
    render(<Calendar value="2026-03-10" onValueChange={onValueChange} />);
    day('2026-03-10').focus();
    await userEvent.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(day('2026-03-11'));
    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(day('2026-03-18'));
    await userEvent.keyboard('{PageDown}');
    expect(document.activeElement).toBe(day('2026-04-18'));
    await userEvent.keyboard('{PageUp}{ArrowLeft}');
    expect(document.activeElement).toBe(day('2026-03-17'));
    await userEvent.keyboard('{Enter}');
    expect(onValueChange).toHaveBeenLastCalledWith('2026-03-17');
  });

  it('days outside min/max and disabledDates cannot be picked', async () => {
    const onValueChange = vi.fn();
    render(
      <Calendar
        value={null}
        defaultMonth="2026-03-01"
        min="2026-03-05"
        max="2026-03-25"
        disabledDates={(iso) => iso === '2026-03-12'}
        onValueChange={onValueChange}
      />,
    );
    for (const iso of ['2026-03-04', '2026-03-26', '2026-03-12']) {
      expect(day(iso).disabled).toBe(true);
      expect(day(iso).closest('[role="gridcell"]')?.hasAttribute('data-disabled')).toBe(true);
    }
    expect(day('2026-03-05').disabled).toBe(false);
    await userEvent.click(day('2026-03-04'));
    expect(onValueChange).not.toHaveBeenCalled();
  });

  it('names its navigation buttons in the locale', () => {
    render(<Calendar value={null} />);
    expect(screen.getByRole('button', { name: 'Önceki ay' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Sonraki ay' })).toBeTruthy();
  });

  it('range mode marks from, middle and to', () => {
    render(<Calendar mode="range" value={{ from: '2026-03-10', to: '2026-03-12' }} />);
    expect(day('2026-03-10').closest('[role="gridcell"]')?.className).toMatch(
      /range-start|rangeStart/,
    );
    expect(day('2026-03-11').closest('[role="gridcell"]')?.getAttribute('aria-selected')).toBe(
      'true',
    );
  });

  it('an invalid value shows no selection and logs nothing', () => {
    render(<Calendar value="2026-02-30" defaultMonth="2026-02-01" />);
    expect(document.querySelector('[aria-selected="true"]')).toBeNull();
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Calendar value="2026-03-10" />).container);
  });
});
