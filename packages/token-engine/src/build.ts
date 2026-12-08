import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import StyleDictionary from 'style-dictionary';
import type { DesignToken, DesignTokens } from 'style-dictionary/types';
import { TokenError } from './errors.js';
import { formatCssValue } from './format.js';
import type { TokenConfig } from './model.js';
import type { ResolvedToken } from './resolve.js';
import { resolveTheme, validateAll, type ResolvedTheme } from './theme.js';

export type Platform = 'web' | 'json';
export const PLATFORMS: readonly Platform[] = ['web', 'json'];

export interface BuildOptions {
  readonly outDir: string;
  readonly platforms: readonly Platform[];
  /** Presets to emit as JSON; all presets when omitted. */
  readonly presets?: readonly string[];
}

const HEADER = 'Generated design tokens. Do not edit.';

type Tree = DesignTokens;

/** Builds a nested DTCG tree of pre-formatted values, keys inserted in sorted path order. */
function toTree(tokens: Iterable<ResolvedToken>): Tree {
  const root: Tree = {};
  const sorted = [...tokens].sort((a, b) => a.path.localeCompare(b.path));
  for (const token of sorted) {
    const segments = token.path.split('.');
    let node = root;
    for (const segment of segments.slice(0, -1)) {
      const next = node[segment];
      const child: Tree = typeof next === 'object' ? next : {};
      node[segment] = child;
      node = child;
    }
    const leaf: DesignToken = {
      $type: token.type,
      $value: formatCssValue(token.type, token.value),
    };
    node[segments[segments.length - 1] ?? ''] = leaf;
  }
  return root;
}

interface Formatted {
  /** CSS block produced by Style Dictionary's `css/variables` format. */
  readonly css: string;
  /** CSS variable name → formatted value, sorted by name. */
  readonly vars: Map<string, string>;
  /** Token path → CSS variable name. */
  readonly names: Map<string, string>;
}

/** Style Dictionary owns naming and the CSS format; nothing is written to disk by it. */
async function format(
  config: TokenConfig,
  tokens: Iterable<ResolvedToken>,
  selector: string,
  header: boolean,
): Promise<Formatted> {
  const sd = new StyleDictionary({
    tokens: toTree(tokens),
    usesDtcg: true,
    log: { verbosity: 'silent', warnings: 'disabled' },
    hooks: { fileHeaders: { 'konfiqo/header': () => [HEADER] } },
    platforms: {
      css: {
        prefix: config.prefix,
        transforms: ['name/kebab'],
        files: [
          {
            destination: 'out.css',
            format: 'css/variables',
            options: {
              selector,
              outputReferences: false,
              showFileHeader: header,
              fileHeader: 'konfiqo/header',
            },
          },
        ],
      },
    },
  });
  const [output] = await sd.formatPlatform('css');
  const platform = await sd.getPlatformTokens('css');
  const names = new Map<string, string>();
  const vars = new Map<string, string>();
  for (const token of platform.allTokens) {
    const name = `--${token.name}`;
    names.set(token.path.join('.'), name);
    vars.set(name, String(token.$value));
  }
  const css = typeof output?.output === 'string' ? output.output : '';
  return { css, vars: new Map([...vars].sort(([a], [b]) => a.localeCompare(b))), names };
}

const record = (vars: Map<string, string>): Record<string, string> => Object.fromEntries(vars);

async function themeVars(config: TokenConfig, theme: ResolvedTheme) {
  const shared = await format(config, theme.shared.values(), config.selectors.light, true);
  const lightBlock = await format(
    config,
    [...theme.shared.values(), ...theme.light.values()],
    config.selectors.light,
    true,
  );
  const dark = await format(config, theme.dark.values(), config.selectors.dark, false);
  const light = new Map([...lightBlock.vars].filter(([name]) => !shared.vars.has(name)));
  const names = new Map([...lightBlock.names, ...dark.names]);
  return {
    shared: shared.vars,
    light,
    dark: dark.vars,
    names,
    css: `${lightBlock.css}\n${dark.css}`,
  };
}

/** Validates everything, then writes the requested artifacts. Returns sorted relative paths. */
export async function buildArtifacts(
  config: TokenConfig,
  options: BuildOptions,
): Promise<string[]> {
  const issues = await validateAll(config);
  if (issues.length > 0) throw new TokenError(issues);

  const files = new Map<string, string>();

  if (options.platforms.includes('web')) {
    const theme = await resolveTheme(config, config.defaultPreset);
    const vars = await themeVars(config, theme);
    files.set('css/tokens.css', vars.css);

    const compat: Record<string, string> = {};
    const lines: string[] = [];
    for (const [legacy, path] of Object.entries(config.compat)) {
      const target = vars.names.get(path) ?? '';
      compat[legacy] = target;
      lines.push(`  ${legacy}: var(${target});`);
    }
    files.set(
      'css/compat.css',
      `/**\n * ${HEADER}\n */\n\n${config.selectors.compat} {\n${lines.join('\n')}\n}\n`,
    );

    const tokens = {
      shared: record(vars.shared),
      light: record(vars.light),
      dark: record(vars.dark),
    };
    const presets = config.presets.map((p) => ({ id: p.id, name: p.name }));
    const allNames = [
      ...new Set([...vars.shared.keys(), ...vars.light.keys(), ...vars.dark.keys()]),
    ].sort();
    const json = (value: unknown): string => JSON.stringify(value, null, 2);
    files.set(
      'index.js',
      `// ${HEADER}\nexport const tokens = ${json(tokens)};\n\nexport const compat = ${json(compat)};\n\nexport const presets = ${json(presets)};\n`,
    );
    files.set(
      'index.d.ts',
      [
        `// ${HEADER}`,
        `export type TokenVariable =\n${allNames.map((n) => `  | '${n}'`).join('\n')};`,
        'export declare const tokens: {',
        '  readonly shared: Readonly<Record<string, string>>;',
        '  readonly light: Readonly<Record<string, string>>;',
        '  readonly dark: Readonly<Record<string, string>>;',
        '};',
        'export declare const compat: Readonly<Record<string, string>>;',
        'export declare const presets: readonly { readonly id: string; readonly name: string }[];',
        '',
      ].join('\n'),
    );
  }

  if (options.platforms.includes('json')) {
    const wanted = options.presets ?? config.presets.map((p) => p.id);
    for (const id of wanted) {
      const vars = await themeVars(config, await resolveTheme(config, id));
      const content = {
        shared: record(vars.shared),
        light: record(vars.light),
        dark: record(vars.dark),
      };
      files.set(`json/${id}.json`, `${JSON.stringify(content, null, 2)}\n`);
    }
  }

  const written = [...files.keys()].sort();
  for (const relative of written) {
    const target = join(options.outDir, relative);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, files.get(relative) ?? '');
  }
  return written;
}
