import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Checkbox, Field } from '../../index.js';

function Controlled() {
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(false);
  return <Checkbox label="c" checked={checked} onCheckedChange={setChecked} />;
}

describe('Checkbox', () => {
  it('is named by its label and toggles with Space and click', async () => {
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Kabul ediyorum" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole('checkbox', { name: 'Kabul ediyorum' });
    box.focus();
    await userEvent.keyboard(' ');
    expect(box.getAttribute('aria-checked')).toBe('true');
    await userEvent.click(screen.getByText('Kabul ediyorum'));
    expect(box.getAttribute('aria-checked')).toBe('false');
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('indeterminate is aria-checked="mixed"', () => {
    render(<Checkbox label="Tümü" checked="indeterminate" />);
    expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('mixed');
  });

  it('works controlled and uncontrolled', async () => {
    render(
      <div>
        <Controlled />
        <Checkbox label="u" defaultChecked />
      </div>,
    );
    await userEvent.click(screen.getByRole('checkbox', { name: 'c' }));
    expect(screen.getByRole('checkbox', { name: 'c' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('checkbox', { name: 'u' }).getAttribute('aria-checked')).toBe('true');
  });

  it('disabled does not toggle', async () => {
    render(<Checkbox label="d" disabled />);
    await userEvent.click(screen.getByRole('checkbox'));
    expect(screen.getByRole('checkbox').getAttribute('aria-checked')).toBe('false');
  });

  it('takes its name, description and invalid state from a Field', () => {
    render(
      <Field label="Onay" error="Gerekli">
        <Checkbox />
      </Field>,
    );
    const box = screen.getByRole('checkbox', { name: 'Onay' });
    expect(box.getAttribute('aria-invalid')).toBe('true');
    expect(box.getAttribute('aria-describedby')).toBeTruthy();
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Checkbox label="a" description="Açıklama" />).container);
  });
});
