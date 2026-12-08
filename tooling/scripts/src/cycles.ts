/**
 * Finds every elementary cycle reachable in a directed graph, each reported once,
 * rotated to start at its lexicographically smallest node. Deterministic output.
 */
export function findCycles(graph: ReadonlyMap<string, readonly string[]>): string[][] {
  const seen = new Set<string>();
  const cycles: string[][] = [];
  const nodes = [...graph.keys()].sort();

  const visit = (node: string, path: string[], onPath: Set<string>): void => {
    for (const next of [...(graph.get(node) ?? [])].sort()) {
      if (onPath.has(next)) {
        const cycle = path.slice(path.indexOf(next));
        const key = canonical(cycle).join('>');
        if (!seen.has(key)) {
          seen.add(key);
          cycles.push(canonical(cycle));
        }
        continue;
      }
      path.push(next);
      onPath.add(next);
      visit(next, path, onPath);
      onPath.delete(next);
      path.pop();
    }
  };

  for (const start of nodes) visit(start, [start], new Set([start]));
  return cycles.sort((a, b) => a.join('>').localeCompare(b.join('>')));
}

function canonical(cycle: readonly string[]): string[] {
  let min = 0;
  cycle.forEach((node, index) => {
    if (node < (cycle[min] ?? node)) min = index;
  });
  return [...cycle.slice(min), ...cycle.slice(0, min)];
}
