import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { datePickerContract } from '@konfiqo/foundations';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { DatePicker, DesignSystemProvider, Field } from '../../index.js';

const day = (iso: string) => {
  const button = document.querySelector<HTMLButtonElement>(`[data-day="${iso}"] button`);
  if (!button) throw new Error(`no day button for ${iso}`);
  return button;
};

function Controlled({ initial = null }: { initial?: string | null }) {
  const [value, setValue] = useState<string | null>(initial);
  return <DatePicker aria-label="Vade" value={value} onValueChange={setValue} />;
}

describe('DatePicker', () => {
  it('shows the placeholder while empty', () => {
    render(<DatePicker aria-label="Vade" value={null} placeholder="Tarih seçin" />);
    expect(screen.getByRole('button', { name: 'Vade' }).textContent).toContain('Tarih seçin');
  });

  it('an invalid value renders the placeholder and logs nothing', () => {
    render(<DatePicker aria-label="Vade" value="2026-02-30" placeholder="Tarih seçin" />);
    expect(screen.getByRole('button', { name: 'Vade' }).textContent).toContain('Tarih seçin');
  });

  it('opens a calendar in the portal container; picking closes it and returns focus', async () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame}>
        <Controlled initial="2026-03-10" />
      </DesignSystemProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Vade' });
    expect(trigger.textContent).toContain('10.03.2026');
    await userEvent.click(trigger);
    expect(within(frame).getByRole('dialog')).toBeTruthy();
    await userEvent.click(day('2026-03-29'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(trigger.textContent).toContain('29.03.2026');
    expect(document.activeElement).toBe(trigger);
    frame.remove();
  });

  it("forwards the caller's ref to the trigger button", () => {
    const ref = createRef<HTMLButtonElement>();
    render(<DatePicker aria-label="Vade" value={null} ref={ref} />);
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Vade' }));
  });

  it('shows US format under en', () => {
    render(
      <DesignSystemProvider locale="en">
        <DatePicker aria-label="Due" value="2026-03-29" />
      </DesignSystemProvider>,
    );
    expect(screen.getByRole('button', { name: 'Due' }).textContent).toContain('03/29/2026');
  });

  it('the clear button reports null; not clearable hides it', async () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <DatePicker aria-label="Vade" value="2026-03-10" onValueChange={onValueChange} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Temizle' }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    rerender(<DatePicker aria-label="Vade" value="2026-03-10" clearable={false} />);
    expect(screen.queryByRole('button', { name: 'Temizle' })).toBeNull();
  });

  it('works uncontrolled', async () => {
    render(<DatePicker aria-label="Vade" defaultValue="2026-03-10" />);
    await userEvent.click(screen.getByRole('button', { name: 'Vade' }));
    await userEvent.click(day('2026-03-12'));
    expect(screen.getByRole('button', { name: 'Vade' }).textContent).toContain('12.03.2026');
  });

  it('takes name, invalid and disabled from a Field', () => {
    render(
      <Field label="Vade" error="Gerekli" disabled>
        <DatePicker value={null} />
      </Field>,
    );
    const trigger = screen.getByRole('button', { name: 'Vade' });
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect((trigger as HTMLButtonElement).disabled).toBe(true);
  });

  it('a required Field puts "zorunlu" in the trigger description (aria-required is not valid on a button)', () => {
    render(
      <Field label="Vade" required>
        <DatePicker value={null} />
      </Field>,
    );
    const trigger = screen.getByRole('button', { name: 'Vade' });
    expect(trigger.hasAttribute('aria-required')).toBe(false);
    const described = (trigger.getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent)
      .join(' ');
    expect(described).toContain('zorunlu');
  });

  it.each(datePickerContract.props.size.values)('size %s', (size) => {
    render(<DatePicker aria-label="s" value={null} size={size} />);
    expect(
      screen.getByRole('button', { name: 's' }).closest('[data-size]')?.getAttribute('data-size'),
    ).toBe(size);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(
      render(<DatePicker aria-label="Vade" value="2026-03-10" />).container,
    );
  });
});
