import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { switchContract } from '@konfiqo/foundations';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Switch } from '../../index.js';

function Controlled() {
  const [on, setOn] = useState(false);
  return <Switch label="c" checked={on} onCheckedChange={setOn} />;
}

describe('Switch', () => {
  it('is a switch named by its label and toggles with Space', async () => {
    render(<Switch label="Bildirimler" />);
    const sw = screen.getByRole('switch', { name: 'Bildirimler' });
    sw.focus();
    await userEvent.keyboard(' ');
    expect(sw.getAttribute('aria-checked')).toBe('true');
  });

  it.each(switchContract.props.size.values)('size %s', (size) => {
    render(<Switch label="s" size={size} />);
    expect(screen.getByRole('switch').dataset['size']).toBe(size);
  });

  it('works controlled and uncontrolled', async () => {
    render(
      <div>
        <Controlled />
        <Switch label="u" defaultChecked />
      </div>,
    );
    await userEvent.click(screen.getByRole('switch', { name: 'c' }));
    expect(screen.getByRole('switch', { name: 'c' }).getAttribute('aria-checked')).toBe('true');
    expect(screen.getByRole('switch', { name: 'u' }).getAttribute('aria-checked')).toBe('true');
  });

  it('disabled does not toggle', async () => {
    render(<Switch label="d" disabled />);
    await userEvent.click(screen.getByRole('switch'));
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('false');
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Switch label="a" />).container);
  });
});
