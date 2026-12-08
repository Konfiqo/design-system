import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { nativeSelectContract } from '@konfiqo/foundations';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { NativeSelect } from '../../index.js';

const options = [
  { value: 'tr', label: 'Türkiye' },
  { value: 'de', label: 'Almanya' },
  { value: 'xx', label: 'Kapalı', disabled: true },
];

function Controlled() {
  const [value, setValue] = useState('');
  return (
    <NativeSelect
      aria-label="c"
      options={options}
      placeholder="Ülke seçin"
      value={value}
      onChange={(e) => {
        setValue(e.target.value);
      }}
    />
  );
}

describe('NativeSelect', () => {
  it('shows a disabled placeholder while empty', () => {
    render(<NativeSelect aria-label="Ülke" options={options} placeholder="Ülke seçin" />);
    const select = screen.getByRole<HTMLSelectElement>('combobox', { name: 'Ülke' });
    expect(select.value).toBe('');
    const placeholder = screen.getByRole<HTMLOptionElement>('option', { name: 'Ülke seçin' });
    expect(placeholder.disabled).toBe(true);
    expect(placeholder.selected).toBe(true);
  });

  it('renders options and disables the disabled ones', () => {
    render(<NativeSelect aria-label="Ülke" options={options} />);
    expect(screen.getByRole<HTMLOptionElement>('option', { name: 'Kapalı' }).disabled).toBe(true);
    expect(screen.getAllByRole('option')).toHaveLength(3);
  });

  it.each(nativeSelectContract.props.size.values)('size %s', (size) => {
    const { container } = render(<NativeSelect aria-label="x" options={options} size={size} />);
    expect((container.firstElementChild as HTMLElement).dataset['size']).toBe(size);
  });

  it('works controlled and uncontrolled', async () => {
    render(
      <div>
        <Controlled />
        <NativeSelect aria-label="u" options={options} defaultValue="de" />
      </div>,
    );
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'c' }), 'tr');
    expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'c' }).value).toBe('tr');
    expect(screen.getByRole<HTMLSelectElement>('combobox', { name: 'u' }).value).toBe('de');
  });

  it('invalid sets aria-invalid', () => {
    render(<NativeSelect aria-label="x" options={options} invalid />);
    expect(screen.getByRole('combobox').getAttribute('aria-invalid')).toBe('true');
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(
      render(<NativeSelect aria-label="x" options={options} placeholder="Seçin" />).container,
    );
  });
});
