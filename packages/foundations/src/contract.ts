/** What a prop accepts. Enumerated props list `values`; others name a `type`. */
export interface PropSpec {
  readonly values?: readonly string[];
  readonly type?:
    | 'boolean'
    | 'string'
    | 'number'
    | 'node'
    | 'function'
    | 'date'
    | 'element'
    | 'icon'
    | 'array'
    | 'object';
  readonly default?: string | boolean | number;
  readonly required?: boolean;
  readonly description: string;
}

/**
 * A platform-neutral component contract: the closed vocabulary (names, prop values, defaults)
 * every implementation (`@konfiqo/react`, later React Native) follows and the manifest documents.
 */
export interface ComponentContract {
  readonly name: string;
  readonly description: string;
  /** Sub-components exported alongside, e.g. `TableRow`. */
  readonly parts?: readonly string[];
  readonly props: Readonly<Record<string, PropSpec>>;
  /** One JSX example that renders on its own. */
  readonly example: string;
}

/** The union of a contract prop's enumerated values. */
export type PropValues<
  C extends ComponentContract,
  K extends keyof C['props'],
> = C['props'][K] extends {
  readonly values: readonly (infer V)[];
}
  ? V
  : never;

const PASCAL = /^[A-Z][A-Za-z0-9]*$/;

function deepFreeze<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

/** Validates a contract and freezes it. Throws on the first inconsistency. */
export function defineContract<const C extends ComponentContract>(contract: C): C {
  const { name } = contract;
  if (!PASCAL.test(name)) throw new Error(`contract name "${name}" is not PascalCase`);
  for (const part of contract.parts ?? []) {
    if (!PASCAL.test(part)) throw new Error(`${name}: part "${part}" is not PascalCase`);
  }
  if (contract.example.trim() === '') throw new Error(`${name}: example is empty`);
  for (const [prop, spec] of Object.entries(contract.props)) {
    if (spec.values && spec.default !== undefined && !spec.values.includes(String(spec.default))) {
      throw new Error(
        `${name}.${prop}: default "${String(spec.default)}" is not one of ${spec.values.join(', ')}`,
      );
    }
    if (!spec.values && !spec.type) throw new Error(`${name}.${prop}: needs values or a type`);
  }
  return deepFreeze(contract);
}
