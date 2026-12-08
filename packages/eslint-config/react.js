// @ts-check
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import { base } from './base.js';

/**
 * React DOM packages: base rules + React, hooks and browser globals.
 * @param {{ tsconfigRootDir: string }} options
 */
export function reactConfig(options) {
  return tseslint.config(
    ...base(options),
    {
      files: ['**/*.{ts,tsx}'],
      ...react.configs.flat.recommended,
      ...react.configs.flat['jsx-runtime'],
      languageOptions: { globals: globals.browser },
      settings: { react: { version: 'detect' } },
    },
    reactHooks.configs.flat.recommended,
  );
}
