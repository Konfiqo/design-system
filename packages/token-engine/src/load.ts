import { TokenError } from './errors.js';
import { isRecord, readJson } from './json.js';
import { TOKEN_TYPES, type FlatToken, type Issue, type TokenType } from './model.js';

function asTokenType(value: unknown): TokenType | undefined {
  return TOKEN_TYPES.find((type) => type === value);
}

/**
 * Loads one DTCG file and flattens it. Group `$type` is inherited by descendants;
 * keys starting with `$` are metadata, never tokens. Keys are walked in sorted order
 * so the result is deterministic.
 */
export async function loadTokenFile(file: string): Promise<FlatToken[]> {
  const root = await readJson(file);
  const tokens: FlatToken[] = [];
  const issues: Issue[] = [];
  if (!isRecord(root)) {
    throw new TokenError([{ file, path: '', message: 'expected a JSON object at the top level' }]);
  }

  const walk = (
    node: Record<string, unknown>,
    path: readonly string[],
    inherited: unknown,
  ): void => {
    const groupType = node['$type'] ?? inherited;
    for (const key of Object.keys(node).sort()) {
      if (key.startsWith('$')) continue;
      const child = node[key];
      const childPath = [...path, key];
      if (!isRecord(child)) {
        issues.push({
          file,
          path: childPath.join('.'),
          message: 'expected a token or a group object',
        });
        continue;
      }
      if (!('$value' in child)) {
        walk(child, childPath, groupType);
        continue;
      }
      const declared = child['$type'] ?? groupType;
      const type = asTokenType(declared);
      if (type === undefined) {
        issues.push({
          file,
          path: childPath.join('.'),
          message:
            declared === undefined
              ? 'missing $type'
              : `unsupported $type ${JSON.stringify(declared)}`,
        });
        continue;
      }
      const description = child['$description'];
      tokens.push({
        path: childPath.join('.'),
        type,
        value: child['$value'],
        file,
        ...(typeof description === 'string' ? { description } : {}),
      });
    }
  };

  walk(root, [], undefined);
  if (issues.length > 0) throw new TokenError(issues);
  return tokens;
}
