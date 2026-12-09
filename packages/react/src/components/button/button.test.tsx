import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { buttonContract } from '@konfiqo/foundations';
import { Plus } from '@konfiqo/icons-react';
import { describe, expect, it, vi } from 'vitest';
import { expectNoAxeViolations } from '../../../test/axe.js';
import { srcDir } from '../../../test/css-lint.js';
import { Button } from '../../index.js';

describe('Button', () => {
  it('defaults to a primary md button that does not submit', () => {
    render(<Button>Kaydet</Button>);
    const el = screen.getByRole('button', { name: 'Kaydet' });
    expect(el.dataset).toMatchObject({ variant: 'primary', size: 'md' });
    expect(el.getAttribute('type')).toBe('button');
  });

  it.each(buttonContract.props.variant.values)('variant %s', (variant) => {
    render(<Button variant={variant}>B</Button>);
    expect(screen.getByRole('button').dataset['variant']).toBe(variant);
  });

  it('has an accent variant for a highlighted creation action', () => {
    expect(buttonContract.props.variant.values).toContain('accent');
    render(<Button variant="accent">Yeni seviye</Button>);
    expect(screen.getByRole('button', { name: 'Yeni seviye' }).dataset['variant']).toBe('accent');
    const css = readFileSync(join(srcDir, 'components/button/button.module.css'), 'utf8');
    expect(css).toMatch(
      /\[data-variant='accent'\] \{\s*--_bg: var\(--ds-color-action-accent\);\s*--_fg: var\(--ds-color-action-on-accent\);\s*--_shadow: var\(--ds-shadow-action-accent\);/,
    );
  });

  it.each(buttonContract.props.size.values)('size %s', (size) => {
    render(<Button size={size}>B</Button>);
    expect(screen.getByRole('button').dataset['size']).toBe(size);
  });

  it('inside a form, a default button does not submit', async () => {
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => {
      e.preventDefault();
    });
    render(
      <form onSubmit={onSubmit}>
        <Button>B</Button>
      </form>,
    );
    await userEvent.click(screen.getByRole('button'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('activates with click, Enter and Space', async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>B</Button>);
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole('button'));
    await userEvent.click(screen.getByRole('button'));
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(3);
  });

  it.each(['loading', 'disabled'] as const)('%s blocks click, Enter and Space', async (state) => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e: { preventDefault: () => void }) => {
      e.preventDefault();
    });
    render(
      <form onSubmit={onSubmit}>
        <Button type="submit" onClick={onClick} {...{ [state]: true }}>
          B
        </Button>
      </form>,
    );
    const el = screen.getByRole('button');
    await userEvent.click(el);
    el.focus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('loading is busy, stays focusable, keeps its label and shows a spinner', () => {
    render(<Button loading>Kaydet</Button>);
    const el = screen.getByRole('button', { name: 'Kaydet' });
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(el.getAttribute('aria-disabled')).toBe('true');
    expect(el.hasAttribute('disabled')).toBe(false);
    expect(el.querySelector('[data-spinner]')).not.toBeNull();
  });

  it('renders start and end icons as decoration', () => {
    render(
      <Button startIcon={Plus} endIcon={Plus}>
        Yeni
      </Button>,
    );
    const icons = screen
      .getByRole('button', { name: 'Yeni' })
      .querySelectorAll('svg[aria-hidden="true"]');
    expect(icons).toHaveLength(2);
  });

  it('asChild styles a link as a button', () => {
    render(
      <Button asChild variant="outline">
        <a href="/orders">Siparişler</a>
      </Button>,
    );
    const el = screen.getByRole('link', { name: 'Siparişler' });
    expect(el.className).toMatch(/ds-button-root/);
    expect(el.dataset['variant']).toBe('outline');
    expect(el.getAttribute('type')).toBeNull();
  });

  it('fills the width on request', () => {
    render(<Button fullWidth>B</Button>);
    expect(screen.getByRole('button').dataset['fullWidth']).toBe('');
  });

  it('is accessible in every state', async () => {
    const { container } = render(
      <div>
        <Button>A</Button>
        <Button loading>B</Button>
        <Button disabled>C</Button>
      </div>,
    );
    await expectNoAxeViolations(container);
  });
});
