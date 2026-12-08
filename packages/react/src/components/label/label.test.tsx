import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Input, Label } from '../../index.js';

describe('Label', () => {
  it('labels a control by id', async () => {
    const { container } = render(
      <div>
        <Label htmlFor="q" required>
          Ara
        </Label>
        <Input id="q" />
      </div>,
    );
    expect(screen.getByRole('textbox', { name: 'Ara' })).toBeTruthy();
    expect(container.querySelector('[data-required-marker]')).not.toBeNull();
    await expectNoAxeViolations(container);
  });
});
