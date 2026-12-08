import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { radioGroupContract } from '@konfiqo/foundations';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { RadioGroup } from '../../index.js';

const options = [
  { value: 'std', label: 'Standart' },
  { value: 'exp', label: 'Ekspres', disabled: true },
  { value: 'pick', label: 'Mağazadan al', description: 'Ücretsiz' },
];

function Controlled() {
  const [value, setValue] = useState('std');
  return <RadioGroup aria-label="c" options={options} value={value} onValueChange={setValue} />;
}

describe('RadioGroup', () => {
  it('is a radiogroup of named radios', () => {
    render(<RadioGroup aria-label="Teslimat" options={options} defaultValue="std" />);
    expect(screen.getByRole('radiogroup', { name: 'Teslimat' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Standart' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });

  it('arrow keys move the selection and skip disabled options', async () => {
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        aria-label="Teslimat"
        options={options}
        defaultValue="std"
        onValueChange={onValueChange}
      />,
    );
    screen.getByRole('radio', { name: 'Standart' }).focus();
    // Radix moves focus in a timeout and checks the radio only while the arrow key is down,
    // as in a browser; hold the key until the focus has moved.
    await userEvent.keyboard('{ArrowDown>}');
    await new Promise((r) => setTimeout(r, 0));
    await userEvent.keyboard('{/ArrowDown}');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: /Mağazadan al/ }));
    expect(onValueChange).toHaveBeenLastCalledWith('pick');
  });

  it.each(radioGroupContract.props.orientation.values)('orientation %s', (orientation) => {
    render(<RadioGroup aria-label="o" options={options} orientation={orientation} />);
    expect(screen.getByRole('radiogroup').getAttribute('aria-orientation')).toBe(orientation);
  });

  it('works controlled', async () => {
    render(<Controlled />);
    await userEvent.click(screen.getByRole('radio', { name: /Mağazadan al/ }));
    expect(screen.getByRole('radio', { name: /Mağazadan al/ }).getAttribute('aria-checked')).toBe(
      'true',
    );
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(
      render(<RadioGroup aria-label="a" options={options} defaultValue="std" />).container,
    );
  });
});
