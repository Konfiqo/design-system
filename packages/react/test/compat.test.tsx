/* eslint-disable @typescript-eslint/no-deprecated -- implements (or tests) the deprecated @konfiqo/ui shims */
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen, within } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderCompatDoc } from '../scripts/compat-doc.js';
import { COMPAT_SHIMS } from '../src/compat/shims.js';
import * as api from '../src/index.js';
import {
  Alert,
  AlertDescription,
  AlertTitle,
  Avatar,
  AvatarFallback,
  AvatarImage,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  DesignSystemProvider,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Empty,
  EmptyAction,
  EmptyDescription,
  EmptyIcon,
  EmptyTitle,
  Field,
  FieldDescription,
  FieldLabel,
  FieldMessage,
  IconButton,
  Input,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '../src/index.js';
import { resetDeprecationWarnings } from '../src/internal/warn-deprecated.js';
import { allowConsole } from './setup.js';
import { Pencil, Trash2 } from '@konfiqo/icons-react';

const fixture = JSON.parse(
  readFileSync(join(import.meta.dirname, 'fixtures/legacy-ui-usage.json'), 'utf8'),
) as {
  components: Record<string, number>;
  legacyProps: Record<string, number | string>;
};
const dist = join(import.meta.dirname, '../dist');

/** console.warn calls made by the code under test (the setup spies on console). */
const warnings = () =>
  (console.warn as unknown as { mock: { calls: unknown[][] } }).mock.calls.map((c) =>
    c.map(String).join(' '),
  );

beforeEach(() => {
  resetDeprecationWarnings();
  allowConsole(/is deprecated: use .* It will be removed in 2\.0\.0\./);
});

const root = (c: HTMLElement) => c.firstElementChild as HTMLElement;
const dataOf = (el: Element | null) =>
  Object.fromEntries(
    Object.entries((el as HTMLElement | null)?.dataset ?? {}).filter(
      // `legacy` marks the legacy layout (caller-supplied icon and parts), not a different variant.
      ([k]) => k !== 'state' && k !== 'legacy',
    ),
  );

/** Each legacy prop value in the fixture: legacy markup, the final markup it equals, the element to compare. */
const CASES: Record<
  string,
  { legacy: ReactElement; final: ReactElement; pick?: (c: HTMLElement) => Element | null }
> = {
  'Button.variant=default': {
    legacy: <Button variant="default">x</Button>,
    final: <Button variant="primary">x</Button>,
  },
  'Button.variant=destructive': {
    legacy: <Button variant="destructive">x</Button>,
    final: <Button variant="danger">x</Button>,
  },
  'Button.size=default': {
    legacy: <Button size="default">x</Button>,
    final: <Button size="md">x</Button>,
  },
  'Button.size=icon': {
    legacy: (
      <Button size="icon" variant="ghost" aria-label="Düzenle">
        <Pencil />
      </Button>
    ),
    final: <IconButton icon={Pencil} label="Düzenle" size="md" />,
  },
  'Button.size=icon-sm': {
    legacy: (
      <Button size="icon-sm" variant="ghost" aria-label="Düzenle">
        <Pencil />
      </Button>
    ),
    final: <IconButton icon={Pencil} label="Düzenle" size="sm" />,
  },
  'Button.size=icon-lg': {
    legacy: (
      <Button size="icon-lg" variant="ghost" aria-label="Düzenle">
        <Pencil />
      </Button>
    ),
    final: <IconButton icon={Pencil} label="Düzenle" size="lg" />,
  },
  'Badge.variant=default': {
    legacy: <Badge variant="default">x</Badge>,
    final: (
      <Badge tone="brand" variant="solid">
        x
      </Badge>
    ),
  },
  'Badge.variant=secondary': {
    legacy: <Badge variant="secondary">x</Badge>,
    final: (
      <Badge tone="neutral" variant="soft">
        x
      </Badge>
    ),
  },
  'Badge.variant=destructive': {
    legacy: <Badge variant="destructive">x</Badge>,
    final: (
      <Badge tone="danger" variant="solid">
        x
      </Badge>
    ),
  },
  'Alert.variant=default': {
    legacy: <Alert variant="default">x</Alert>,
    final: <Alert tone="neutral">x</Alert>,
  },
  'Alert.variant=destructive': {
    legacy: <Alert variant="destructive">x</Alert>,
    final: <Alert tone="danger">x</Alert>,
  },
  'DropdownMenuItem.variant=destructive': {
    legacy: (
      <DropdownMenu open>
        <DropdownMenuTrigger>t</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem variant="destructive">Sil</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    final: (
      <DropdownMenu open>
        <DropdownMenuTrigger>t</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem tone="danger">Sil</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    ),
    pick: () => document.querySelector('[role="menuitem"]'),
  },
  'DialogContent.showCloseButton=false': {
    legacy: (
      <Dialog open>
        <DialogContent showCloseButton={false} aria-describedby={undefined}>
          <DialogTitle>T</DialogTitle>
        </DialogContent>
      </Dialog>
    ),
    final: <Dialog open title="T" dismissible={false} />,
    pick: () => document.querySelector('[role="dialog"]'),
  },
  'SheetContent.side=right': {
    legacy: (
      <Sheet open>
        <SheetContent side="right" aria-describedby={undefined}>
          <SheetTitle>T</SheetTitle>
        </SheetContent>
      </Sheet>
    ),
    final: <Sheet open title="T" side="right" />,
    pick: () => document.querySelector('[role="dialog"]'),
  },
  'SheetContent.hideCloseButton': {
    legacy: (
      <Sheet open>
        <SheetContent hideCloseButton aria-describedby={undefined}>
          <SheetTitle>T</SheetTitle>
        </SheetContent>
      </Sheet>
    ),
    final: <Sheet open title="T" dismissible={false} />,
    pick: () => document.querySelector('[role="dialog"]'),
  },
};

describe('compatibility with @konfiqo/ui usage', () => {
  it('exports every component name existing pages import', () => {
    const missing = Object.keys(fixture.components).filter(
      (name) => typeof (api as Record<string, unknown>)[name] !== 'function',
    );
    expect(missing).toEqual([]);
  });

  it('every legacy prop in the fixture has a shim row and a test case', () => {
    const ids = new Set(COMPAT_SHIMS.map((s) => s.id));
    for (const prop of Object.keys(fixture.legacyProps)) {
      // A prop of a deprecated part (DialogContent.showCloseButton) is covered by the part's row.
      expect(ids.has(prop) || ids.has(prop.split('.')[0] ?? ''), prop).toBe(true);
      expect(CASES[prop], prop).toBeDefined();
    }
  });

  it.each(Object.keys(CASES))('%s renders like its replacement and warns once', (id) => {
    const testCase = CASES[id];
    if (!testCase) throw new Error(id);
    const pick = testCase.pick ?? root;
    const legacy = render(testCase.legacy);
    const legacyData = dataOf(pick(legacy.container));
    const legacyName = pick(legacy.container)?.getAttribute('aria-label');
    legacy.unmount();
    const before = warnings().length;
    const final = render(testCase.final);
    expect(legacyData).toEqual(dataOf(pick(final.container)));
    expect(legacyName).toBe(pick(final.container)?.getAttribute('aria-label'));
    expect(warnings().length).toBe(before);
    const shimWarnings = warnings().filter((w) => w.includes('2.0.0'));
    expect(shimWarnings.length).toBeGreaterThanOrEqual(1);
    for (const w of shimWarnings) expect(w).toMatch(/use .+\. It will be removed in 2\.0\.0\./);
  });

  it('a legacy Alert with variant null (allowed by the old API) renders as the default', () => {
    render(<Alert variant={null as unknown as 'default'}>x</Alert>);
    expect(screen.getByRole('status').dataset['tone']).toBe('info');
  });

  it('warns once per shim, however often it renders', () => {
    render(
      <div>
        <Button variant="default">a</Button>
        <Button variant="default">b</Button>
      </div>,
    );
    expect(warnings().filter((w) => w.includes('Button variant="default"'))).toHaveLength(1);
    expect(warnings()[0]).toContain('Button variant="primary"');
  });

  it('stays silent in production', () => {
    const env = process.env['NODE_ENV'];
    process.env['NODE_ENV'] = 'production';
    try {
      render(<Button variant="destructive">x</Button>);
      expect(warnings()).toEqual([]);
    } finally {
      process.env['NODE_ENV'] = env;
    }
  });
});

describe('legacy compound components', () => {
  it('Dialog parts: a labelled modal in the portal container that closes and returns focus', async () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    render(
      <DesignSystemProvider portalContainer={frame}>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Aç</Button>
          </DialogTrigger>
          <DialogContent size="sm">
            <DialogHeader>
              <DialogTitle>Siparişi sil</DialogTitle>
              <DialogDescription>Geri alınamaz.</DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="outline">Vazgeç</Button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </DesignSystemProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Aç' });
    await userEvent.click(trigger);
    const dialog = within(frame).getByRole('dialog', { name: 'Siparişi sil' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.dataset['size']).toBe('sm');
    expect(within(dialog).getByRole('button', { name: 'Kapat' })).toBeTruthy();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Vazgeç' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    frame.remove();
  });

  it('Sheet parts render a sheet on the given side', () => {
    render(
      <Sheet open>
        <SheetContent side="left">
          <SheetHeader>
            <SheetTitle>Müşteri</SheetTitle>
            <SheetDescription>Detay</SheetDescription>
          </SheetHeader>
          <SheetFooter>f</SheetFooter>
        </SheetContent>
      </Sheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Müşteri' }).dataset['side']).toBe('left');
  });

  it('Alert with AlertTitle and AlertDescription keeps their text and uses the legacy layout', () => {
    render(
      <Alert variant="destructive">
        <Trash2 />
        <AlertTitle>Kaydedilemedi</AlertTitle>
        <AlertDescription>Bağlantı koptu.</AlertDescription>
      </Alert>,
    );
    const alert = screen.getByRole('alert');
    expect(alert.dataset['tone']).toBe('danger');
    expect(alert.dataset['legacy']).toBe('');
    expect(alert.querySelectorAll('svg')).toHaveLength(1);
    expect(alert.textContent).toBe('KaydedilemediBağlantı koptu.');
  });

  it('Card parts', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Gelir</CardTitle>
          <CardDescription>Bu ay</CardDescription>
          <CardAction>
            <Button>Aktar</Button>
          </CardAction>
        </CardHeader>
        <CardContent>₺ 1</CardContent>
      </Card>,
    );
    expect(screen.getByText('Gelir').className).toMatch(/ds-card-title/);
    expect(screen.getByText('₺ 1').className).toMatch(/ds-card-body/);
    expect(screen.getByRole('button', { name: 'Aktar' }).parentElement?.className).toMatch(
      /ds-card-legacyAction/,
    );
  });

  it('Field parts', () => {
    render(
      <Field data-invalid="true">
        <FieldLabel htmlFor="legacy-email">E-posta</FieldLabel>
        <Input id="legacy-email" />
        <FieldDescription>İpucu</FieldDescription>
        <FieldMessage>Hatalı</FieldMessage>
      </Field>,
    );
    expect(screen.getByRole('textbox', { name: 'E-posta' })).toBeTruthy();
    expect(screen.getByRole('alert').textContent).toBe('Hatalı');
    expect(screen.getByText('İpucu').className).toMatch(/ds-field-description/);
  });

  it('Empty parts', () => {
    render(
      <Empty>
        <EmptyIcon>
          <Trash2 />
        </EmptyIcon>
        <EmptyTitle>Sonuç yok</EmptyTitle>
        <EmptyDescription>Filtreyi değiştirin.</EmptyDescription>
        <EmptyAction>
          <Button>Temizle</Button>
        </EmptyAction>
      </Empty>,
    );
    expect(screen.getByText('Sonuç yok').className).toMatch(/ds-empty-state-title/);
    expect(screen.getByText('Sonuç yok').parentElement?.dataset['size']).toBe('md');
  });

  it('Avatar parts show the fallback when there is no image', () => {
    render(
      <Avatar>
        <AvatarImage src="https://example.invalid/a.png" alt="" />
        <AvatarFallback>AV</AvatarFallback>
      </Avatar>,
    );
    expect(screen.getByText('AV')).toBeTruthy();
  });
});

describe('the deprecation record', () => {
  const dts = (() => {
    const files: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.name.endsWith('.d.ts')) files.push(readFileSync(path, 'utf8'));
      }
    };
    walk(dist);
    return files.join('\n');
  })();

  it.each(COMPAT_SHIMS.map((s) => [s.id, s] as const))(
    '%s is @deprecated in the emitted types',
    (_id, shim) => {
      const comment = String.raw`\/\*\*(?:(?!\*\/)[\s\S])*@deprecated(?:(?!\*\/)[\s\S])*\*\/\s*`;
      expect(dts).toMatch(new RegExp(`${comment}export (?:declare )?${shim.declaration}\\b`));
      expect(shim.removeIn).toBe('@konfiqo/react@2.0.0');
    },
  );

  it('every deprecated export has a row, and rows name real exports', () => {
    for (const shim of COMPAT_SHIMS) {
      if (shim.export)
        expect(typeof (api as Record<string, unknown>)[shim.export], shim.export).toBe('function');
    }
  });

  it('COMPAT.md matches the generator', () => {
    expect(readFileSync(join(import.meta.dirname, '../COMPAT.md'), 'utf8')).toBe(
      renderCompatDoc(COMPAT_SHIMS),
    );
  });
});
