import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, expect, vi } from 'vitest';

// jsdom gaps that Radix relies on, defined only where jsdom lacks them (absent or undefined).
const noop = (): undefined => undefined;
function polyfill(target: object, key: string, value: unknown): void {
  if ((target as Record<string, unknown>)[key] === undefined)
    Object.defineProperty(target, key, { value, configurable: true, writable: true });
}
polyfill(
  globalThis,
  'ResizeObserver',
  class {
    observe = noop;
    unobserve = noop;
    disconnect = noop;
  },
);
polyfill(globalThis, 'PointerEvent', MouseEvent);
polyfill(Element.prototype, 'hasPointerCapture', () => false);
polyfill(Element.prototype, 'releasePointerCapture', noop);
polyfill(Element.prototype, 'scrollIntoView', noop);
polyfill(window, 'matchMedia', (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: noop,
  removeEventListener: noop,
  dispatchEvent: () => false,
}));

let allowed: RegExp[] = [];
let calls: string[] = [];

/** Lets the current test log console errors/warnings matching `pattern`. */
export function allowConsole(pattern: RegExp): void {
  allowed.push(pattern);
}

beforeEach(() => {
  allowed = [];
  calls = [];
  for (const level of ['error', 'warn'] as const) {
    vi.spyOn(console, level).mockImplementation((...args: unknown[]) => {
      calls.push(`console.${level}: ${args.map(String).join(' ')}`);
    });
  }
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  const unexpected = calls.filter((c) => !allowed.some((p) => p.test(c)));
  expect(unexpected, 'unexpected console output').toEqual([]);
});
