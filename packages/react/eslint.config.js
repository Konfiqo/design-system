import { reactConfig } from '@konfiqo/eslint-config/react';

export default [
  { ignores: ['src/generated/**'] },
  ...reactConfig({ tsconfigRootDir: import.meta.dirname }),
];
