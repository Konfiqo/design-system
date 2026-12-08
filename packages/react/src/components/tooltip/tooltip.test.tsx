import { render, screen, waitFor, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { tooltipContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Button, DesignSystemProvider, Tooltip } from '../../index.js';

describe('Tooltip', () => {
  it('appears on focus, describes the trigger and closes on Escape', async () => {
    render(
      <Tooltip content="Dışa aktar">
        <Button>Aktar</Button>
      </Tooltip>,
    );
    const trigger = screen.getByRole('button', { name: 'Aktar' });
    await userEvent.tab();
    expect(document.activeElement).toBe(trigger);
    const tip = await screen.findByRole('tooltip');
    expect(tip.textContent).toBe('Dışa aktar');
    expect(trigger.getAttribute('aria-describedby')).toBe(tip.id);
    await userEvent.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('tooltip')).toBeNull();
    });
  });

  it('appears on hover after the provider delay', async () => {
    render(
      <DesignSystemProvider>
        <Tooltip content="İpucu">
          <Button>Üzerine gel</Button>
        </Tooltip>
      </DesignSystemProvider>,
    );
    await userEvent.hover(screen.getByRole('button'));
    expect(screen.queryByRole('tooltip')).toBeNull();
    expect(await screen.findByRole('tooltip')).toBeTruthy();
  });

  it.each(tooltipContract.props.side.values)('side %s', async (side) => {
    render(
      <Tooltip content="t" side={side} defaultOpen>
        <Button>b</Button>
      </Tooltip>,
    );
    await screen.findByRole('tooltip');
    expect(document.querySelector(`[data-side="${side}"]`)).not.toBeNull();
  });

  it('renders inside the provider portal container', async () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame}>
        <Tooltip content="İpucu" defaultOpen>
          <Button>b</Button>
        </Tooltip>
      </DesignSystemProvider>,
    );
    expect(await within(frame).findByRole('tooltip')).toBeTruthy();
    frame.remove();
  });

  it('is accessible', async () => {
    const { container } = render(
      <Tooltip content="İpucu">
        <Button>b</Button>
      </Tooltip>,
    );
    await expectNoAxeViolations(container);
  });
});
