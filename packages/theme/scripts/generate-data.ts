// Embeds @konfiqo/tokens preset data as a TypeScript module, so the theme package has no
// runtime dependency (the API is CommonJS; the sandbox has no network). Presets are stored as
// diffs against the default preset to keep bundles small.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { presets } from '@konfiqo/tokens';

type Section = Record<string, unknown>;
interface Data {
  shared: Section;
  light: Section;
  dark: Section;
}
const SECTIONS = ['shared', 'light', 'dark'] as const;

const read = async (id: string): Promise<Data> =>
  JSON.parse(
    await readFile(fileURLToPath(import.meta.resolve(`@konfiqo/tokens/data/${id}.json`)), 'utf8'),
  ) as Data;

const [first] = presets;
if (first?.id !== 'default') throw new Error('@konfiqo/tokens must list "default" first');
const base = await read('default');

const diffs: Record<string, Partial<Data>> = {};
for (const { id } of presets.slice(1)) {
  const data = await read(id);
  const diff: Partial<Data> = {};
  for (const section of SECTIONS) {
    const changed = Object.entries(data[section]).filter(
      ([path, token]) => JSON.stringify(token) !== JSON.stringify(base[section][path]),
    );
    const missing = Object.keys(base[section]).filter((path) => !(path in data[section]));
    if (missing.length > 0) throw new Error(`preset ${id} lacks ${section} ${missing.join(', ')}`);
    if (changed.length > 0) diff[section] = Object.fromEntries(changed);
  }
  diffs[id] = diff;
}

const json = (value: unknown): string => JSON.stringify(value, null, 2);
const out = join(import.meta.dirname, '../src/generated/data.ts');
await mkdir(dirname(out), { recursive: true });
await writeFile(
  out,
  [
    '// Generated from @konfiqo/tokens by scripts/generate-data.ts. Do not edit.',
    "import type { PresetDiff, PresetInfo, ThemeTokens } from '../types.js';",
    '',
    `export const PRESETS: readonly PresetInfo[] = ${json(presets)};`,
    '',
    `export const BASE = ${json(base)} as unknown as ThemeTokens;`,
    '',
    `export const DIFFS = ${json(diffs)} as unknown as Readonly<Record<string, PresetDiff>>;`,
    '',
  ].join('\n'),
);
