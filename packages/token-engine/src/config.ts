import { dirname, resolve } from 'node:path';
import { TokenError } from './errors.js';
import { isRecord, readJson } from './json.js';
import type { Issue, PresetConfig, TokenConfig } from './model.js';

/**
 * Loads `tokens.config.json`. File lists are resolved against the config's directory;
 * the compat file is read here so the rest of the engine sees one object.
 */
export async function loadConfig(configPath: string): Promise<TokenConfig> {
  const file = resolve(configPath);
  const configDir = dirname(file);
  const raw = await readJson(file);
  const issues: Issue[] = [];
  const fail = (path: string, message: string): void => {
    issues.push({ file, path, message });
  };

  if (!isRecord(raw)) throw new TokenError([{ file, path: '', message: 'expected a JSON object' }]);

  const str = (key: string): string => {
    const value = raw[key];
    if (typeof value !== 'string' || value === '') fail(key, 'expected a non-empty string');
    return typeof value === 'string' ? value : '';
  };
  const files = (value: unknown, path: string): string[] => {
    if (!Array.isArray(value) || !value.every((v): v is string => typeof v === 'string')) {
      fail(path, 'expected an array of file paths');
      return [];
    }
    return value.map((v) => resolve(configDir, v));
  };
  const layers = (
    value: unknown,
    path: string,
  ): { shared: string[]; light: string[]; dark: string[] } => {
    const record = isRecord(value) ? value : {};
    if (!isRecord(value)) fail(path, 'expected { shared, light, dark }');
    return {
      shared: files(record['shared'], `${path}.shared`),
      light: files(record['light'], `${path}.light`),
      dark: files(record['dark'], `${path}.dark`),
    };
  };

  const prefix = str('prefix');
  const selectorsRaw = isRecord(raw['selectors']) ? raw['selectors'] : {};
  const selector = (key: 'light' | 'dark' | 'compat'): string => {
    const value = selectorsRaw[key];
    if (typeof value !== 'string' || value === '')
      fail(`selectors.${key}`, 'expected a non-empty string');
    return typeof value === 'string' ? value : '';
  };
  const selectors = {
    light: selector('light'),
    dark: selector('dark'),
    compat: selector('compat'),
  };
  const base = layers(raw['base'], 'base');

  const presets: PresetConfig[] = [];
  const presetsRaw = raw['presets'];
  if (!Array.isArray(presetsRaw) || presetsRaw.length === 0)
    fail('presets', 'expected a non-empty array');
  (Array.isArray(presetsRaw) ? presetsRaw : []).forEach((entry: unknown, index) => {
    const path = `presets[${String(index)}]`;
    if (!isRecord(entry) || typeof entry['id'] !== 'string' || typeof entry['name'] !== 'string') {
      fail(path, 'expected { id, name, shared, light, dark }');
      return;
    }
    if (presets.some((p) => p.id === entry['id']))
      fail(path, `duplicate preset id "${entry['id']}"`);
    presets.push({ id: entry['id'], name: entry['name'], ...layers(entry, path) });
  });

  const defaultPreset = str('defaultPreset');
  if (defaultPreset !== '' && presets.length > 0 && !presets.some((p) => p.id === defaultPreset)) {
    fail('defaultPreset', `unknown preset "${defaultPreset}"`);
  }

  const compatPath = str('compat');
  if (issues.length > 0) throw new TokenError(issues);

  const compatFile = resolve(configDir, compatPath);
  const compatRaw = await readJson(compatFile);
  const compat: Record<string, string> = {};
  if (!isRecord(compatRaw))
    throw new TokenError([{ file: compatFile, path: '', message: 'expected an object' }]);
  for (const [name, target] of Object.entries(compatRaw)) {
    if (!name.startsWith('--') || typeof target !== 'string') {
      issues.push({ file: compatFile, path: name, message: 'expected "--variable": "token.path"' });
      continue;
    }
    compat[name] = target;
  }
  if (issues.length > 0) throw new TokenError(issues);

  return { prefix, selectors, base, presets, defaultPreset, compat, compatFile, configDir };
}
