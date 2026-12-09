import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { Field, Input, NativeSelect, Textarea } from '../../index.js';

describe('Field', () => {
  it('names the control by its label and leaves it valid without an error', () => {
    render(
      <Field label="E-posta">
        <Input />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'E-posta' });
    expect(input.getAttribute('aria-invalid')).toBeNull();
    expect(input.getAttribute('aria-describedby')).toBeNull();
  });

  it('describes the control by its description, then its error', () => {
    render(
      <Field label="E-posta" description="İş adresiniz" error="Geçersiz adres">
        <Input />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'E-posta' });
    const ids = (input.getAttribute('aria-describedby') ?? '').split(' ');
    expect(ids.map((id) => document.getElementById(id)?.textContent)).toEqual([
      'İş adresiniz',
      'Geçersiz adres',
    ]);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(screen.getByRole('alert').textContent).toBe('Geçersiz adres');
  });

  it('renders the help text under the control, then the error', () => {
    render(
      <Field label="E-posta" description="İş adresiniz" error="Geçersiz adres">
        <Input />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'E-posta' });
    const help = screen.getByText('İş adresiniz');
    const error = screen.getByText('Geçersiz adres');
    expect(input.compareDocumentPosition(help) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(help.compareDocumentPosition(error) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps an id the control already has', () => {
    render(
      <Field label="Ad">
        <Input id="name" />
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'Ad' }).id).toBe('name');
  });

  it('marks required controls', () => {
    const { container } = render(
      <Field label="Ad" required>
        <Input />
      </Field>,
    );
    const input = screen.getByRole('textbox', { name: 'Ad' });
    expect(input.hasAttribute('required')).toBe(true);
    expect(container.querySelector('[data-required-marker]')?.getAttribute('aria-hidden')).toBe(
      'true',
    );
  });

  it('disables the control', () => {
    render(
      <Field label="Not" disabled>
        <Textarea />
      </Field>,
    );
    expect(screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Not' }).disabled).toBe(true);
  });

  it('works with NativeSelect', () => {
    render(
      <Field label="Ülke" error="Seçin">
        <NativeSelect options={[{ value: 'tr', label: 'Türkiye' }]} />
      </Field>,
    );
    expect(screen.getByRole('combobox', { name: 'Ülke' }).getAttribute('aria-invalid')).toBe(
      'true',
    );
  });

  it('is accessible with description and error', async () => {
    const { container } = render(
      <Field label="E-posta" description="İş adresiniz" error="Geçersiz" required>
        <Input />
      </Field>,
    );
    await expectNoAxeViolations(container);
  });
});
