// Marks dist/cjs as CommonJS: the package itself is "type": "module".
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

await writeFile(
  join(import.meta.dirname, '../dist/cjs/package.json'),
  `${JSON.stringify({ type: 'commonjs' })}\n`,
);
