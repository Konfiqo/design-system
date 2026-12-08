/** Writes COMPAT.md from COMPAT_SHIMS. */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { COMPAT_SHIMS } from '../src/compat/shims.ts';
import { renderCompatDoc } from './compat-doc.ts';

writeFileSync(join(import.meta.dirname, '../COMPAT.md'), renderCompatDoc(COMPAT_SHIMS));
console.log(`COMPAT.md: ${String(COMPAT_SHIMS.length)} shim(s)`);
