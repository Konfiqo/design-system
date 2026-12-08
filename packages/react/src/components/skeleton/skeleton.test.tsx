import { render } from '@testing-library/react';
import { skeletonContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { Skeleton } from '../../index.js';

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe('Skeleton', () => {
  it('is hidden from assistive technology and sized by props', () => {
    const el = root(render(<Skeleton width="60%" height="1rem" />).container);
    expect(el.getAttribute('aria-hidden')).toBe('true');
    expect(el.style.inlineSize).toBe('60%');
    expect(el.style.blockSize).toBe('1rem');
  });
  it.each(skeletonContract.props.shape.values)('shape %s', (shape) => {
    expect(root(render(<Skeleton shape={shape} />).container).dataset['shape']).toBe(shape);
  });
});
