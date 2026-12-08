#!/usr/bin/env node
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { buildArtifacts, PLATFORMS, type Platform } from './build.js';
import { loadConfig } from './config.js';
import { formatIssue, TokenError } from './errors.js';
import { validateAll } from './theme.js';

export interface Io {
  readonly out: (text: string) => void;
  readonly err: (text: string) => void;
}

const USAGE = `usage:
  konfiqo-tokens validate --config <tokens.config.json>
  konfiqo-tokens build --config <tokens.config.json> --out <dir> [--platform web|json|data] [--preset <id>]
`;

const defaultIo: Io = {
  out: (text) => process.stdout.write(text),
  err: (text) => process.stderr.write(text),
};

/** Runs the CLI. Returns the exit code: 0 ok, 1 token issues, 2 usage error. */
export async function main(argv: readonly string[], io: Io = defaultIo): Promise<number> {
  const [command, ...rest] = argv;
  let values: { config?: string; out?: string; platform?: string; preset?: string };
  try {
    ({ values } = parseArgs({
      args: rest,
      options: {
        config: { type: 'string' },
        out: { type: 'string' },
        platform: { type: 'string' },
        preset: { type: 'string' },
      },
    }));
  } catch (error) {
    io.err(`${error instanceof Error ? error.message : String(error)}\n${USAGE}`);
    return 2;
  }

  const platform = values.platform;
  const validPlatform = platform === undefined || PLATFORMS.some((p) => p === platform);
  if (
    (command !== 'validate' && command !== 'build') ||
    values.config === undefined ||
    (command === 'build' && values.out === undefined) ||
    !validPlatform
  ) {
    io.err(USAGE);
    return 2;
  }

  try {
    const config = await loadConfig(values.config);
    if (command === 'validate') {
      const issues = await validateAll(config);
      if (issues.length > 0) throw new TokenError(issues);
      io.out(`tokens valid: ${String(config.presets.length)} preset(s)\n`);
      return 0;
    }
    const files = await buildArtifacts(config, {
      outDir: values.out ?? '',
      platforms: platform === undefined ? PLATFORMS : [platform as Platform],
      ...(values.preset === undefined ? {} : { presets: [values.preset] }),
    });
    io.out(files.map((f) => `wrote ${f}\n`).join(''));
    return 0;
  } catch (error) {
    if (!(error instanceof TokenError)) throw error;
    io.err(`${error.issues.map(formatIssue).join('\n')}\n`);
    return 1;
  }
}

const invokedDirectly = (() => {
  const entry = process.argv[1];
  if (entry === undefined) return false;
  try {
    return realpathSync(entry) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
})();

if (invokedDirectly) {
  process.exitCode = await main(process.argv.slice(2));
}
