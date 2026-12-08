import { render, screen } from '@testing-library/react';
import { cardContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Button, Card, CardBody, CardFooter, CardHeader } from '../../index.js';

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;

describe('Card', () => {
  it.each(cardContract.props.padding.values)('padding %s', (padding) => {
    expect(root(render(<Card padding={padding} />).container).dataset['padding']).toBe(padding);
  });

  it.each(cardContract.props.as.values)('renders as %s', (as) => {
    expect(root(render(<Card as={as} />).container).tagName).toBe(as.toUpperCase());
  });

  it('header renders an h3 title, description and actions', () => {
    render(
      <Card>
        <CardHeader title="Gelir" description="Bu ay" actions={<Button>Dışa aktar</Button>} />
        <CardBody>₺ 12.000</CardBody>
        <CardFooter>Güncellendi</CardFooter>
      </Card>,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Gelir' })).toBeTruthy();
    expect(screen.getByText('Bu ay')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Dışa aktar' })).toBeTruthy();
  });

  it('header level is configurable', () => {
    render(<CardHeader title="T" headingLevel={2} />);
    expect(screen.getByRole('heading', { level: 2 })).toBeTruthy();
  });

  it('is accessible', async () => {
    const { container } = render(
      <Card as="section" aria-label="Gelir">
        <CardHeader title="Gelir" />
        <CardBody>x</CardBody>
      </Card>,
    );
    await expectNoAxeViolations(container);
  });
});
