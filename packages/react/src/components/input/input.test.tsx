import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { inputContract } from '@konfiqo/foundations';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Input } from '../../index.js';

function Controlled() {
  const [value, setValue] = useState('a');
  return (
    <Input
      aria-label="c"
      value={value}
      onChange={(e) => {
        setValue(e.target.value);
      }}
    />
  );
}

describe('Input', () => {
  it.each(inputContract.props.size.values)('size %s', (size) => {
    const { container } = render(<Input aria-label="x" size={size} />);
    expect((container.firstElementChild as HTMLElement).dataset['size']).toBe(size);
  });

  it('defaults to md and text', () => {
    const { container } = render(<Input aria-label="x" />);
    expect((container.firstElementChild as HTMLElement).dataset['size']).toBe('md');
    expect(screen.getByRole('textbox').getAttribute('type')).toBe('text');
  });

  it('invalid sets aria-invalid', () => {
    render(<Input aria-label="x" invalid />);
    expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
  });

  it('works controlled and uncontrolled', async () => {
    render(
      <div>
        <Controlled />
        <Input aria-label="u" defaultValue="b" />
      </div>,
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'c' }), 'x');
    await userEvent.type(screen.getByRole('textbox', { name: 'u' }), 'y');
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'c' }).value).toBe('ax');
    expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'u' }).value).toBe('by');
  });

  it('renders adornments around the input and forwards the ref to the input', () => {
    let el: HTMLInputElement | null = null;
    render(
      <Input
        aria-label="Fiyat"
        startAdornment="₺"
        endAdornment="KDV dahil"
        ref={(node) => {
          el = node;
        }}
      />,
    );
    expect(screen.getByText('₺')).toBeTruthy();
    expect(screen.getByText('KDV dahil')).toBeTruthy();
    expect(el).toBe(screen.getByRole('textbox', { name: 'Fiyat' }));
  });

  it('disabled', () => {
    render(<Input aria-label="x" disabled />);
    expect(screen.getByRole<HTMLInputElement>('textbox').disabled).toBe(true);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Input aria-label="x" startAdornment="₺" />).container);
  });
});
