import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { popoverContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import {
  Button,
  DesignSystemProvider,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../index.js';

describe('Popover', () => {
  it('opens from its trigger, closes on Escape and returns focus', async () => {
    render(
      <Popover>
        <PopoverTrigger asChild>
          <Button>Filtre</Button>
        </PopoverTrigger>
        <PopoverContent aria-label="Filtreler">
          <Button>Uygula</Button>
        </PopoverContent>
      </Popover>,
    );
    const trigger = screen.getByRole('button', { name: 'Filtre' });
    await userEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Filtreler' })).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  it.each(popoverContract.props.width.values)('width %s', (width) => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>t</PopoverTrigger>
        <PopoverContent width={width} aria-label="p">
          x
        </PopoverContent>
      </Popover>,
    );
    expect(screen.getByRole('dialog').dataset['width']).toBe(width);
  });

  it('renders inside the provider portal container', () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame}>
        <Popover defaultOpen>
          <PopoverTrigger>t</PopoverTrigger>
          <PopoverContent aria-label="p">x</PopoverContent>
        </Popover>
      </DesignSystemProvider>,
    );
    expect(within(frame).getByRole('dialog')).toBeTruthy();
    frame.remove();
  });

  it('is accessible open', async () => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>t</PopoverTrigger>
        <PopoverContent aria-label="p">x</PopoverContent>
      </Popover>,
    );
    await expectNoAxeViolations(document.body);
  });
});
