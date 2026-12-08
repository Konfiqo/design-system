import { render, screen } from '@testing-library/react';
import { spinnerContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { DesignSystemProvider, Spinner } from '../../index.js';

describe('Spinner', () => {
  it('is a status named "Yükleniyor" by default', () => {
    render(<Spinner />);
    expect(screen.getByRole('status', { name: 'Yükleniyor' }).dataset['size']).toBe('md');
  });

  it('uses the locale and an explicit label', () => {
    render(
      <DesignSystemProvider locale="en">
        <Spinner />
        <Spinner label="Saving" />
      </DesignSystemProvider>,
    );
    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy();
    expect(screen.getByRole('status', { name: 'Saving' })).toBeTruthy();
  });

  it.each(spinnerContract.props.size.values)('size %s', (size) => {
    render(<Spinner size={size} />);
    expect(screen.getByRole('status').dataset['size']).toBe(size);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Spinner />).container);
  });
});
