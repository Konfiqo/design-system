import { isAlias } from './alias.js';
import { isRecord } from './json.js';
import type { FlatToken, Issue, TokenType } from './model.js';

type Check = (value: unknown) => string | undefined;

const isNumber = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

const color: Check = (v) => {
  if (!isRecord(v)) return 'expected a color object { colorSpace, components, alpha?, hex? }';
  if (v['colorSpace'] !== 'oklch' && v['colorSpace'] !== 'srgb') {
    return 'colorSpace must be "oklch" or "srgb"';
  }
  const c = v['components'];
  if (!Array.isArray(c) || c.length !== 3 || !c.every(isNumber)) {
    return 'components must be an array of 3 numbers';
  }
  const alpha = v['alpha'];
  if (alpha !== undefined && (!isNumber(alpha) || alpha < 0 || alpha > 1)) {
    return 'alpha must be a number in [0, 1]';
  }
  const hex = v['hex'];
  if (hex !== undefined && (typeof hex !== 'string' || !/^#[0-9a-f]{6}$/.test(hex))) {
    return 'hex must match #rrggbb (lowercase)';
  }
  return undefined;
};

const measure =
  (units: readonly string[], label: string): Check =>
  (v) => {
    if (!isRecord(v)) return `expected a ${label} object { value, unit }`;
    if (!isNumber(v['value'])) return `${label} value must be a number`;
    if (typeof v['unit'] !== 'string' || !units.includes(v['unit'])) {
      return `${label} unit must be one of ${units.join(', ')}`;
    }
    return undefined;
  };

const dimension = measure(['px', 'rem'], 'dimension');
const duration = measure(['ms', 's'], 'duration');

const cubicBezier: Check = (v) => {
  if (!Array.isArray(v) || v.length !== 4 || !v.every(isNumber)) {
    return 'cubicBezier must be [x1, y1, x2, y2] with x values in [0, 1]';
  }
  const [x1, , x2] = v;
  const inRange = (x: number | undefined): boolean => x !== undefined && x >= 0 && x <= 1;
  return inRange(x1) && inRange(x2)
    ? undefined
    : 'cubicBezier must be [x1, y1, x2, y2] with x values in [0, 1]';
};

const fontFamily: Check = (v) =>
  (typeof v === 'string' && v !== '') ||
  (Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'string' && x !== ''))
    ? undefined
    : 'fontFamily must be a non-empty string or array of strings';

const fontWeight: Check = (v) =>
  isNumber(v) && v >= 1 && v <= 1000 ? undefined : 'fontWeight must be a number in [1, 1000]';

const number: Check = (v) => (isNumber(v) ? undefined : 'expected a number');

const orAlias =
  (check: Check): Check =>
  (v) =>
    isAlias(v) ? undefined : check(v);

const SHADOW_FIELDS = ['offsetX', 'offsetY', 'blur', 'spread'] as const;

const shadowLayer: Check = (v) => {
  if (!isRecord(v)) return 'shadow layer must be { color, offsetX, offsetY, blur, spread, inset? }';
  const colorProblem = orAlias(color)(v['color']);
  if (colorProblem !== undefined) return `shadow color: ${colorProblem}`;
  for (const field of SHADOW_FIELDS) {
    const problem = orAlias(dimension)(v[field]);
    if (problem !== undefined) return `shadow ${field}: ${problem}`;
  }
  if (v['inset'] !== undefined && typeof v['inset'] !== 'boolean')
    return 'shadow inset must be a boolean';
  return undefined;
};

const shadow: Check = (v) => {
  if (Array.isArray(v)) {
    if (v.length === 0) return 'shadow must have at least one layer';
    for (const layer of v) {
      const problem = shadowLayer(layer);
      if (problem !== undefined) return problem;
    }
    return undefined;
  }
  return shadowLayer(v);
};

const CHECKS: Readonly<Record<TokenType, Check>> = {
  color,
  dimension,
  duration,
  cubicBezier,
  fontFamily,
  fontWeight,
  number,
  shadow,
};

/** Shape-checks a token's value for its `$type`. An alias is valid anywhere a value is. */
export function validateValue(token: FlatToken): Issue[] {
  const problem = orAlias(CHECKS[token.type])(token.value);
  return problem === undefined ? [] : [{ file: token.file, path: token.path, message: problem }];
}

export { isAlias } from './alias.js';
