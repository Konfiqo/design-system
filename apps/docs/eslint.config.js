import { reactConfig } from '@konfiqo/eslint-config/react';

export default [
  { ignores: ['dist/**', 'storybook-static/**'] },
  ...reactConfig({ tsconfigRootDir: import.meta.dirname }),
  // Storybook loads main/preview and story files through their default exports.
  { files: ['.storybook/**', 'stories/**'], rules: { 'no-restricted-syntax': 'off' } },
];
