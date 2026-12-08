import { render, screen } from '@testing-library/react';
import { textareaContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Textarea } from '../../index.js';

describe('Textarea', () => {
  it('defaults to 3 rows, vertical resize', () => {
    render(<Textarea aria-label="Not" />);
    const el = screen.getByRole('textbox', { name: 'Not' });
    expect(el.getAttribute('rows')).toBe('3');
    expect(el.dataset['resize']).toBe('vertical');
  });

  it.each(textareaContract.props.resize.values)('resize %s', (resize) => {
    render(<Textarea aria-label="Not" resize={resize} />);
    expect(screen.getByRole('textbox').dataset['resize']).toBe(resize);
  });

  it('invalid and disabled', () => {
    render(<Textarea aria-label="Not" invalid disabled />);
    const el = screen.getByRole<HTMLTextAreaElement>('textbox');
    expect(el.getAttribute('aria-invalid')).toBe('true');
    expect(el.disabled).toBe(true);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Textarea aria-label="Not" />).container);
  });
});
