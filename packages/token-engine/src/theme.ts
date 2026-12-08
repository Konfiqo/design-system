import { TokenError } from './errors.js';
import { loadTokenFile } from './load.js';
import type { FlatToken, Issue, TokenConfig } from './model.js';
import { nameCollisions } from './names.js';
import { resolveAliases, type ResolvedToken } from './resolve.js';
import { validateValue } from './values.js';

export type Mode = 'light' | 'dark';
export const MODES: readonly Mode[] = ['light', 'dark'];

export interface ResolvedTheme {
  readonly presetId: string;
  /** Mode-independent tokens. */
  readonly shared: Map<string, ResolvedToken>;
  /** Tokens from the light layers only (shared tokens are not repeated here). */
  readonly light: Map<string, ResolvedToken>;
  readonly dark: Map<string, ResolvedToken>;
}

async function loadFiles(files: readonly string[], issues: Issue[]): Promise<FlatToken[]> {
  const loaded: FlatToken[] = [];
  for (const file of files) {
    try {
      loaded.push(...(await loadTokenFile(file)));
    } catch (error) {
      if (!(error instanceof TokenError)) throw error;
      issues.push(...error.issues);
    }
  }
  return loaded;
}

/** Adds base tokens; a path defined twice (in this or an earlier base layer) is an issue. */
function define(
  target: Map<string, FlatToken>,
  tokens: readonly FlatToken[],
  issues: Issue[],
  earlier: ReadonlyMap<string, FlatToken> = new Map(),
): void {
  for (const token of tokens) {
    const existing = target.get(token.path) ?? earlier.get(token.path);
    if (existing !== undefined) {
      issues.push({
        file: token.file,
        path: token.path,
        message: `defined in both ${existing.file} and ${token.file}`,
      });
      continue;
    }
    target.set(token.path, token);
  }
}

/** Applies preset tokens; they may only replace existing paths and must keep the $type. */
function override(
  target: Map<string, FlatToken>,
  tokens: readonly FlatToken[],
  presetId: string,
  issues: Issue[],
): void {
  for (const token of tokens) {
    const existing = target.get(token.path);
    if (existing === undefined) {
      issues.push({
        file: token.file,
        path: token.path,
        message: `preset "${presetId}" overrides unknown token`,
      });
      continue;
    }
    if (existing.type !== token.type) {
      issues.push({
        file: token.file,
        path: token.path,
        message: `preset "${presetId}" changes $type from ${existing.type} to ${token.type}`,
      });
      continue;
    }
    target.set(token.path, token);
  }
}

const issueKey = (i: Issue): string => `${i.file}\u0000${i.path}\u0000${i.message}`;

function dedupe(issues: readonly Issue[]): Issue[] {
  const seen = new Set<string>();
  return issues.filter((issue) => {
    const key = issueKey(issue);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Merges `base.shared → base[mode] → preset.shared → preset[mode]`, validates every value and
 * resolves aliases per mode over shared ∪ mode. Throws a TokenError carrying every issue.
 */
export async function resolveTheme(config: TokenConfig, presetId: string): Promise<ResolvedTheme> {
  const issues: Issue[] = [];
  const preset = config.presets.find((p) => p.id === presetId);
  if (preset === undefined) {
    throw new TokenError([
      { file: config.configDir, path: 'presets', message: `unknown preset "${presetId}"` },
    ]);
  }

  const shared = new Map<string, FlatToken>();
  define(shared, await loadFiles(config.base.shared, issues), issues);
  const modes = new Map<Mode, Map<string, FlatToken>>();
  for (const mode of MODES) {
    const layer = new Map<string, FlatToken>();
    define(layer, await loadFiles(config.base[mode], issues), issues, shared);
    modes.set(mode, layer);
  }

  const light = modes.get('light') ?? new Map<string, FlatToken>();
  const dark = modes.get('dark') ?? new Map<string, FlatToken>();
  for (const [path, token] of light) {
    if (!dark.has(path)) issues.push({ file: token.file, path, message: 'missing in dark' });
  }
  for (const [path, token] of dark) {
    if (!light.has(path)) issues.push({ file: token.file, path, message: 'missing in light' });
  }

  override(shared, await loadFiles(preset.shared, issues), preset.id, issues);
  for (const mode of MODES) {
    const layer = modes.get(mode) ?? new Map<string, FlatToken>();
    override(layer, await loadFiles(preset[mode], issues), preset.id, issues);
  }

  for (const map of [shared, light, dark]) {
    for (const token of map.values()) issues.push(...validateValue(token));
  }

  const sharedResult = resolveAliases(shared);
  issues.push(...sharedResult.issues);
  const resolvedModes = new Map<Mode, Map<string, ResolvedToken>>();
  for (const mode of MODES) {
    const layer = modes.get(mode) ?? new Map<string, FlatToken>();
    const combined = new Map<string, FlatToken>([...shared, ...layer]);
    const result = resolveAliases(combined);
    issues.push(...result.issues.filter((issue) => layer.has(issue.path)));
    resolvedModes.set(mode, new Map([...result.resolved].filter(([path]) => layer.has(path))));
  }

  if (issues.length > 0) throw new TokenError(dedupe(issues));
  return {
    presetId: preset.id,
    shared: sharedResult.resolved,
    light: resolvedModes.get('light') ?? new Map<string, ResolvedToken>(),
    dark: resolvedModes.get('dark') ?? new Map<string, ResolvedToken>(),
  };
}

/** Validates every preset and the compatibility map. Returns all issues (empty = valid). */
export async function validateAll(config: TokenConfig): Promise<Issue[]> {
  const issues: Issue[] = [];
  let defaultTheme: ResolvedTheme | undefined;
  for (const preset of config.presets) {
    try {
      const theme = await resolveTheme(config, preset.id);
      if (preset.id === config.defaultPreset) defaultTheme = theme;
      for (const mode of MODES) {
        issues.push(
          ...(await nameCollisions(config.prefix, [
            [...theme.shared.values()],
            [...theme[mode].values()],
          ])),
        );
      }
    } catch (error) {
      if (!(error instanceof TokenError)) throw error;
      issues.push(...error.issues);
    }
  }
  if (defaultTheme !== undefined) {
    const theme = defaultTheme;
    for (const [name, target] of Object.entries(config.compat)) {
      const known = theme.shared.has(target) || (theme.light.has(target) && theme.dark.has(target));
      if (!known) {
        issues.push({
          file: config.compatFile,
          path: name,
          message: `compat "${name}" targets unknown token "${target}"`,
        });
      }
    }
  }
  return dedupe(issues);
}
