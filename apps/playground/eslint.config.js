import { reactConfig } from '@konfiqo/eslint-config/react';

export default [
  { ignores: ['.next/**', 'next-env.d.ts'] },
  ...reactConfig({ tsconfigRootDir: import.meta.dirname }),
  // Next.js loads pages, layouts and its config through default exports.
  {
    files: ['app/**/{page,layout}.tsx', 'next.config.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
];
