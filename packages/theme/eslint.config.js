import { base } from '@konfiqo/eslint-config/base';

export default [
  { ignores: ['src/generated/**', 'test/*.cjs'] },
  ...base({ tsconfigRootDir: import.meta.dirname }),
];
