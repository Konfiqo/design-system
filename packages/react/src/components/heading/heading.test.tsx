import { render, screen } from '@testing-library/react';
import { headingContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Heading } from '../../index.js';

describe('Heading', () => {
  it.each([
    [1, '2xl'],
    [2, 'xl'],
    [3, 'lg'],
    [4, 'md'],
    [5, 'md'],
    [6, 'md'],
  ] as const)('level %i has size %s', (level, size) => {
    render(<Heading level={level}>T</Heading>);
    const el = screen.getByRole('heading', { level });
    expect(el.tagName).toBe(`H${String(level)}`);
    expect(el.dataset['size']).toBe(size);
  });

  it.each(headingContract.props.size.values)(
    'size %s overrides the look, not the level',
    (size) => {
      render(
        <Heading level={2} size={size}>
          T
        </Heading>,
      );
      expect(screen.getByRole('heading', { level: 2 }).dataset['size']).toBe(size);
    },
  );

  it('truncates', () => {
    render(
      <Heading level={2} truncate>
        T
      </Heading>,
    );
    expect(screen.getByRole('heading').dataset['truncate']).toBe('');
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Heading level={1}>T</Heading>).container);
  });
});
