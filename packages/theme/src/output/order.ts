/**
 * Token paths in the order Style Dictionary emits them: paths are inserted into a nested object
 * in sorted order and read back depth-first, so integer-like keys (`chart.1`, `neutral.50`)
 * come first within their group, as JavaScript objects order them.
 */
export function emissionOrder(paths: Iterable<string>): string[] {
  interface Node {
    [key: string]: Node | string;
  }
  const root: Node = {};
  for (const path of [...paths].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) {
    const segments = path.split('.');
    let node = root;
    for (const segment of segments.slice(0, -1)) {
      const next = node[segment];
      node = typeof next === 'object' ? next : (node[segment] = {});
    }
    node[segments[segments.length - 1] ?? ''] = path;
  }
  const out: string[] = [];
  const walk = (node: Node): void => {
    for (const value of Object.values(node)) {
      if (typeof value === 'string') out.push(value);
      else walk(value);
    }
  };
  walk(root);
  return out;
}
