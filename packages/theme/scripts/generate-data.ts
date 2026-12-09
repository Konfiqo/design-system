// Embeds @konfiqo/tokens preset data as a TypeScript module, so the theme package has no
// runtime dependency (the API is CommonJS; the sandbox has no network). Presets are stored as
// diffs against the default preset to keep bundles small.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compat, presets } from '@konfiqo/tokens';
import { cssVarName } from '../src/value/names.ts';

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

// Legacy variable → token path (the tokens package maps legacy → --ds- variable name).
const pathByVar = new Map(
  ['shared', 'light', 'dark'].flatMap((section) =>
    Object.keys(base[section as keyof Data]).map((path) => [cssVarName(path), path] as const),
  ),
);
const compatPaths = Object.fromEntries(
  Object.entries(compat).map(([legacy, variable]) => {
    const path = pathByVar.get(variable);
    if (path === undefined) throw new Error(`compat ${legacy} targets unknown ${variable}`);
    return [legacy, path];
  }),
);

// What backoffice's globals.css shows before any tenant theme (`:root` plus each mode): the
// starting point of legacy theme conversion (src/legacy). A test fixture of @konfiqo/tokens.
const legacyDefault = JSON.parse(
  await readFile(
    join(import.meta.dirname, '../../tokens/test/fixtures/legacy-default.json'),
    'utf8',
  ),
) as { root: Record<string, string>; light: Record<string, string>; dark: Record<string, string> };

// Values changed in each preset since the legacy themes: M2 contrast corrections (user decision
// 2026-12-08) and visual identity E (2026-12-10). Conversion applies them to rows that still hold
// the old preset value, so untouched rows get the new look and customised values are kept.
const contrastCorrections = (
  JSON.parse(
    await readFile(
      join(import.meta.dirname, '../../tokens/test/fixtures/contrast-corrections.json'),
      'utf8',
    ),
  ) as { corrections: unknown[] }
).corrections;

// Precise type of toNativeTheme()'s result, nested by token path.
const NATIVE_LEAF: Record<string, string> = {
  color: 'string',
  dimension: 'number',
  duration: 'number',
  cubicBezier: 'readonly [number, number, number, number]',
  fontFamily: 'string',
  fontWeight: 'number',
  number: 'number',
  shadow: 'readonly NativeShadow[]',
};
interface TypeNode {
  [key: string]: TypeNode | string;
}
const typeTree: TypeNode = {};
for (const section of ['shared', 'light'] as const) {
  for (const [path, token] of Object.entries(base[section])) {
    const segments = path.split('.');
    let node = typeTree;
    for (const segment of segments.slice(0, -1)) {
      const next = node[segment];
      node = typeof next === 'object' ? next : (node[segment] = {});
    }
    node[segments[segments.length - 1] ?? ''] =
      NATIVE_LEAF[(token as { type: string }).type] ?? 'unknown';
  }
}
const printType = (node: TypeNode, indent: string): string =>
  `{\n${Object.entries(node)
    .map(
      ([key, value]) =>
        `${indent}  readonly ${JSON.stringify(key)}: ${typeof value === 'string' ? value : printType(value, `${indent}  `)};`,
    )
    .join('\n')}\n${indent}}`;

const json = (value: unknown): string => JSON.stringify(value);
const out = join(import.meta.dirname, '../src/generated/data.ts');
await mkdir(dirname(out), { recursive: true });
await writeFile(
  out,
  [
    '// Generated from @konfiqo/tokens by scripts/generate-data.ts. Do not edit.',
    "import type { NativeShadow, PresetDiff, PresetInfo, ThemeTokens } from '../types.js';",
    '',
    `export const PRESETS: readonly PresetInfo[] = ${json(presets)};`,
    '',
    `export const BASE = ${json(base)} as unknown as ThemeTokens;`,
    '',
    `export const DIFFS = ${json(diffs)} as unknown as Readonly<Record<string, PresetDiff>>;`,
    '',
    '/** Legacy CSS variable → token path. */',
    `export const COMPAT: Readonly<Record<string, string>> = ${json(compatPaths)};`,
    '',
    "/** backoffice globals.css before any tenant theme: `root` (both modes) and each mode's variables. */",
    `export const LEGACY_DEFAULT: Readonly<{ root: Readonly<Record<string, string>>; light: Readonly<Record<string, string>>; dark: Readonly<Record<string, string>> }> = ${json(legacyDefault)};`,
    '',
    '/** Preset values changed since the legacy themes (WCAG AA corrections, identity E): applied to legacy rows that still hold the old value. */',
    `export const CONTRAST_CORRECTIONS: readonly { readonly preset: string; readonly mode: 'light' | 'dark'; readonly variable: string; readonly legacy: string; readonly corrected: string; readonly reason: 'contrast' | 'identity-e' }[] = ${json(contrastCorrections)};`,
    '',
    '/** The theme for React Native, nested by token path. */',
    `export type NativeTheme = ${printType(typeTree, '')};`,
    '',
  ].join('\n'),
);
