import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisuallyHidden } from '../../index.js';

describe('VisuallyHidden', () => {
  it('keeps text in the accessibility tree with the hidden class', () => {
    render(
      <button type="button">
        <VisuallyHidden>Sil</VisuallyHidden>×
      </button>,
    );
    const btn = screen.getByRole('button', { name: 'Sil×' });
    expect(btn.querySelector('span')?.className).toMatch(/ds-visually-hidden-root/);
  });
});
