import { render } from '@testing-library/react';
import { textContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Text } from '../../index.js';

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe('Text', () => {
  it('defaults to a paragraph', () => {
    const el = root(render(<Text>t</Text>).container);
    expect(el.tagName).toBe('P');
    expect(el.dataset).toMatchObject({ size: 'md', tone: 'default', weight: 'regular' });
  });

  it.each(textContract.props.as.values)('renders as %s', (v) => {
    expect(root(render(<Text as={v}>t</Text>).container).tagName).toBe(v.toUpperCase());
  });
  it.each(textContract.props.size.values)('size %s', (v) => {
    expect(root(render(<Text size={v}>t</Text>).container).dataset['size']).toBe(v);
  });
  it.each(textContract.props.tone.values)('tone %s', (v) => {
    expect(root(render(<Text tone={v}>t</Text>).container).dataset['tone']).toBe(v);
  });
  it.each(textContract.props.weight.values)('weight %s', (v) => {
    expect(root(render(<Text weight={v}>t</Text>).container).dataset['weight']).toBe(v);
  });

  it('truncates and uses the mono font on request', () => {
    const el = root(
      render(
        <Text truncate mono>
          t
        </Text>,
      ).container,
    );
    expect(el.dataset).toMatchObject({ truncate: '', mono: '' });
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Text>t</Text>).container);
  });
});
