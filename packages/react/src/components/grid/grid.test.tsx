import { render } from '@testing-library/react';
import { gridContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Grid } from '../../index.js';

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe('Grid', () => {
  it('fixes the column count', () => {
    const el = root(render(<Grid columns={3} />).container);
    expect(el.style.getPropertyValue('--_columns')).toBe('3');
    expect(el.dataset['layout']).toBe('columns');
  });

  it.each(gridContract.props.minItemWidth.values)('fits columns of at least %s', (v) => {
    const el = root(render(<Grid minItemWidth={v} />).container);
    expect(el.dataset).toMatchObject({ layout: 'auto', min: v });
  });

  it.each(gridContract.props.gap.values)('gap %s', (v) => {
    expect(root(render(<Grid gap={v} />).container).dataset['gap']).toBe(v);
  });

  it('defaults to one column', () => {
    const el = root(render(<Grid />).container);
    expect(el.style.getPropertyValue('--_columns')).toBe('1');
  });

  it('rejects column counts outside 1–12 at compile time', () => {
    // @ts-expect-error 13 is not a column count
    render(<Grid columns={13} />);
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Grid columns={2}>a</Grid>).container);
  });
});
