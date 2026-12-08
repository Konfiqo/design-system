import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DesignSystemProvider, useMessages, usePortalContainer } from '../index.js';

function Probe() {
  const m = useMessages();
  const container = usePortalContainer();
  return <span data-container={container?.id ?? 'none'}>{m.close}</span>;
}

describe('DesignSystemProvider', () => {
  it('defaults to Turkish messages', () => {
    render(
      <DesignSystemProvider>
        <Probe />
      </DesignSystemProvider>,
    );
    expect(screen.getByText('Kapat')).toBeTruthy();
  });

  it('switches to English', () => {
    render(
      <DesignSystemProvider locale="en">
        <Probe />
      </DesignSystemProvider>,
    );
    expect(screen.getByText('Close')).toBeTruthy();
  });

  it('works without a provider (Turkish, no container)', () => {
    render(<Probe />);
    expect(screen.getByText('Kapat').getAttribute('data-container')).toBe('none');
  });

  it('exposes the portal container', () => {
    const el = document.createElement('div');
    el.id = 'frame-root';
    render(
      <DesignSystemProvider portalContainer={el}>
        <Probe />
      </DesignSystemProvider>,
    );
    expect(screen.getByText('Kapat').getAttribute('data-container')).toBe('frame-root');
  });
});
