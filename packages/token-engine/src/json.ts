import { readFile } from 'node:fs/promises';
import { TokenError } from './errors.js';

/** Reads and parses a JSON file, turning syntax errors into a TokenError naming the file. */
export async function readJson(file: string): Promise<unknown> {
  const text = await readFile(file, 'utf8').catch((cause: unknown) => {
    throw new TokenError([{ file, path: '', message: `cannot read file (${String(cause)})` }]);
  });
  try {
    return JSON.parse(text) as unknown;
  } catch (cause) {
    const reason = cause instanceof Error ? cause.message : String(cause);
    throw new TokenError([{ file, path: '', message: `invalid JSON: ${reason}` }]);
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
