import { render, screen } from '@testing-library/react';
import { badgeContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Badge } from '../../index.js';

describe('Badge', () => {
  it('defaults to neutral soft', () => {
    render(<Badge>Taslak</Badge>);
    expect(screen.getByText('Taslak').dataset).toMatchObject({ tone: 'neutral', variant: 'soft' });
  });
  it.each(badgeContract.props.tone.values)('tone %s', (tone) => {
    render(<Badge tone={tone}>B</Badge>);
    expect(screen.getByText('B').dataset['tone']).toBe(tone);
  });
  it.each(badgeContract.props.variant.values)('variant %s', (variant) => {
    render(<Badge variant={variant}>B</Badge>);
    expect(screen.getByText('B').dataset['variant']).toBe(variant);
  });
  it('is accessible', async () => {
    await expectNoAxeViolations(render(<Badge tone="success">Ödendi</Badge>).container);
  });
});
