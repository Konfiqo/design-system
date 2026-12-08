import { render, screen } from '@testing-library/react';
import { alertContract } from '@konfiqo/foundations';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Alert, Button } from '../../index.js';

describe('Alert', () => {
  it.each([
    ['danger', 'alert'],
    ['warning', 'alert'],
    ['info', 'status'],
    ['success', 'status'],
    ['neutral', 'status'],
  ] as const)('tone %s has role %s', (tone, role) => {
    render(
      <Alert tone={tone} title="Başlık">
        Mesaj
      </Alert>,
    );
    const el = screen.getByRole(role);
    expect(el.dataset['tone']).toBe(tone);
    expect(el.textContent).toContain('Başlık');
    expect(el.textContent).toContain('Mesaj');
  });

  it('covers every tone in the contract', () => {
    expect([...alertContract.props.tone.values].sort()).toEqual([
      'danger',
      'info',
      'neutral',
      'success',
      'warning',
    ]);
  });

  it('defaults to info and renders an action', () => {
    render(<Alert action={<Button size="sm">Tekrar dene</Button>}>Bağlantı koptu</Alert>);
    expect(screen.getByRole('status').dataset['tone']).toBe('info');
    expect(screen.getByRole('button', { name: 'Tekrar dene' })).toBeTruthy();
  });

  it('is accessible', async () => {
    await expectNoAxeViolations(
      render(
        <Alert tone="danger" title="Hata">
          x
        </Alert>,
      ).container,
    );
  });
});
