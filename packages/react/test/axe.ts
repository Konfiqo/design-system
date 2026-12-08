import axe from 'axe-core';
import { expect } from 'vitest';

/** Runs axe on `container` (color contrast is skipped: jsdom does not compute styles). */
export async function expectNoAxeViolations(container: Element): Promise<void> {
  const result = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  const violations = result.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`,
  );
  expect(violations).toEqual([]);
}
