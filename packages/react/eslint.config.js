import { reactConfig } from '@konfiqo/eslint-config/react';

export default [
  { ignores: ['src/generated/**'] },
  ...reactConfig({ tsconfigRootDir: import.meta.dirname }),
  // Storybook reads a story file's metadata from its default export.
  { files: ['src/**/*.stories.tsx'], rules: { 'no-restricted-syntax': 'off' } },
];
