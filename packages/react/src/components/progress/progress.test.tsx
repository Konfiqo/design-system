import { render, screen } from '@testing-library/react';
import { progressContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Progress } from '../../index.js';

describe('Progress', () => {
  it('exposes value and max', () => {
    render(<Progress label="Yükleme" value={40} />);
    const bar = screen.getByRole('progressbar', { name: 'Yükleme' });
    expect(bar.getAttribute('aria-valuenow')).toBe('40');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
  });

  it('is indeterminate without a value', () => {
    render(<Progress label="Yükleme" />);
    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBeNull();
    expect(bar.dataset['state']).toBe('indeterminate');
  });

  it.each([
    [-5, '0'],
    [250, '100'],
  ])('clamps %i to %s', (value, now) => {
    render(<Progress label="x" value={value} />);
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe(now);
  });

  it.each(progressContract.props.tone.values)('tone %s', (tone) => {
    render(<Progress label="x" value={1} tone={tone} />);
    expect(screen.getByRole('progressbar').dataset['tone']).toBe(tone);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Progress label="Yükleme" value={40} />).container);
  });
});
