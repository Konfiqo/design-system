/**
 * The module sandbox loads @konfiqo/react as one CommonJS bundle with React supplied by the host,
 * styles inlined from styles.css and no network. These tests build that bundle and use it.
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import * as React from 'react';
import * as JsxRuntime from 'react/jsx-runtime';
import * as ReactDOM from 'react-dom';
import * as ReactDOMClient from 'react-dom/client';
import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';

const dist = join(import.meta.dirname, '../dist');
let code = '';
let bundle: Record<string, unknown> = {};

const HOST_MODULES: Record<string, unknown> = {
  react: React,
  'react/jsx-runtime': JsxRuntime,
  'react-dom': ReactDOM,
  'react-dom/client': ReactDOMClient,
};

beforeAll(() => {
  // The esbuild CLI, in its own process: esbuild's JS API refuses to run inside jsdom.
  const esbuild = join(
    dirname(createRequire(import.meta.url).resolve('esbuild/package.json')),
    'bin/esbuild',
  );
  code = execFileSync(
    esbuild,
    [
      join(dist, 'index.js'),
      '--bundle',
      '--format=cjs',
      '--platform=browser',
      '--external:react',
      '--external:react-dom',
      '--define:process.env.NODE_ENV="production"',
      '--log-level=error',
    ],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
  );
  const module = { exports: {} as Record<string, unknown> };
  const require = (id: string): unknown => {
    if (!(id in HOST_MODULES)) throw new Error(`sandbox cannot require ${id}`);
    return HOST_MODULES[id];
  };
  // The sandbox iframe has no `process`: shadow Node's global inside the bundle.
  // eslint-disable-next-line @typescript-eslint/no-implied-eval -- evaluating the bundle is the point
  const evaluate = new Function('require', 'module', 'exports', 'process', code) as (
    req: typeof require,
    mod: typeof module,
    exp: Record<string, unknown>,
    proc: undefined,
  ) => void;
  evaluate(require, module, module.exports, undefined);
  bundle = module.exports;
}, 60_000);

describe('sandbox CommonJS bundle', () => {
  it('requires nothing but the host React modules', () => {
    const required = [...code.matchAll(/require\("([^"]+)"\)/g)].map((m) => m[1]);
    expect([...new Set(required)].sort()).toEqual(
      [...new Set(required)].filter((id) => id !== undefined && id in HOST_MODULES).sort(),
    );
  });

  it('exports the components', () => {
    expect(typeof bundle['Button']).toBe('function');
    expect(typeof bundle['Dialog']).toBe('function');
  });

  it("renders a Dialog into the provider's portal container", () => {
    const frame = document.createElement('div');
    document.body.append(frame);
    const Provider = bundle['DesignSystemProvider'] as React.ComponentType<{
      portalContainer: HTMLElement;
      children?: React.ReactNode;
    }>;
    const Dialog = bundle['Dialog'] as React.ComponentType<{ open: boolean; title: string }>;
    const { container, unmount } = render(
      React.createElement(
        Provider,
        { portalContainer: frame },
        React.createElement(Dialog, { open: true, title: 't' }),
      ),
    );
    expect(frame.querySelector('[role="dialog"]')?.textContent).toContain('t');
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    unmount();
    frame.remove();
  });

  it('a production bundle logs no deprecation warning where there is no process', () => {
    const Button = bundle['Button'] as React.ComponentType<{
      variant: string;
      children?: React.ReactNode;
    }>;
    const { unmount } = render(React.createElement(Button, { variant: 'destructive' }, 'x'));
    const warned = (console.warn as unknown as { mock: { calls: unknown[][] } }).mock.calls;
    expect(warned.map((c) => String(c[0])).filter((m) => m.includes('deprecated'))).toEqual([]);
    unmount();
  });

  it('styles.css needs no network and defines every class the bundle uses', () => {
    const css = readFileSync(join(dist, 'styles.css'), 'utf8');
    expect(css).not.toMatch(/@import/);
    expect(css).not.toMatch(/url\(/);
    const classes = new Set([...code.matchAll(/(?<![\w-])ds-[A-Za-z0-9-]+/g)].map((m) => m[0]));
    expect(classes.size).toBeGreaterThan(50);
    // Class maps also carry scoped keyframe names (ds-spinner-spin).
    const missing = [...classes].filter(
      (c) => !css.includes(`.${c}`) && !css.includes(`@keyframes ${c}`),
    );
    expect(missing).toEqual([]);
  });
});
