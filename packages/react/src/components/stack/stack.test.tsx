import { render } from '@testing-library/react';
import { stackContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Stack } from '../../index.js';

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe('Stack', () => {
  it('defaults to a column with gap md', () => {
    const { container } = render(<Stack>a</Stack>);
    const el = root(container);
    expect(el.tagName).toBe('DIV');
    expect(el.dataset).toMatchObject({
      direction: 'column',
      gap: 'md',
      align: 'stretch',
      justify: 'start',
    });
    expect(el.dataset['wrap']).toBeUndefined();
  });

  it.each(stackContract.props.direction.values)('direction %s', (v) => {
    expect(root(render(<Stack direction={v} />).container).dataset['direction']).toBe(v);
  });
  it.each(stackContract.props.gap.values)('gap %s', (v) => {
    expect(root(render(<Stack gap={v} />).container).dataset['gap']).toBe(v);
  });
  it.each(stackContract.props.align.values)('align %s', (v) => {
    expect(root(render(<Stack align={v} />).container).dataset['align']).toBe(v);
  });
  it.each(stackContract.props.justify.values)('justify %s', (v) => {
    expect(root(render(<Stack justify={v} />).container).dataset['justify']).toBe(v);
  });
  it.each(stackContract.props.as.values)('renders as %s', (v) => {
    expect(root(render(<Stack as={v} />).container).tagName).toBe(v.toUpperCase());
  });

  it('wraps on request', () => {
    expect(root(render(<Stack wrap />).container).dataset['wrap']).toBe('');
  });

  it('is accessible as a list', async () => {
    const { container } = render(
      <Stack as="ul">
        <li>a</li>
        <li>b</li>
      </Stack>,
    );
    await expectNoAxeViolations(container);
  });
});
