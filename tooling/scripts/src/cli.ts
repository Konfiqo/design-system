import { resolve } from 'node:path';
import { checkWorkspace } from './check.ts';
import { loadWorkspace } from './workspace.ts';

const root = resolve(import.meta.dirname, '../../..');
const packages = loadWorkspace(root);
const problems = checkWorkspace(packages);

if (problems.length > 0) {
  for (const { file, message } of problems) process.stderr.write(`${file}: ${message}\n`);
  process.stderr.write(`\nworkspace check failed: ${String(problems.length)} problem(s)\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(
    `workspace check passed: ${String(packages.length)} packages, no boundary violations\n`,
  );
}
