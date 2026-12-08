/** Asserts that `next build` prerendered the home page with our components' server HTML. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const html = readFileSync(join(import.meta.dirname, '../.next/server/app/index.html'), 'utf8');
const expected = ['ds-page-header', 'ds-button-root', '<h1', '<main', 'ds-app-shell-root'];
const missing = expected.filter((needle) => !html.includes(needle));
if (missing.length > 0) {
  console.error(`prerendered index.html lacks: ${missing.join(', ')}`);
  process.exit(1);
}
console.log(`prerender check passed (${String(expected.length)} markers)`);
