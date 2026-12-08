// @ts-check
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';
import { base } from './base.js';

/**
 * React Native packages: React rules without DOM globals, and DOM-only APIs banned.
 * @param {{ tsconfigRootDir: string }} options
 */
export function reactNativeConfig(options) {
  return tseslint.config(
    ...base(options),
    {
      files: ['**/*.{ts,tsx}'],
      ...react.configs.flat.recommended,
      ...react.configs.flat['jsx-runtime'],
      settings: { react: { version: 'detect' } },
    },
    reactHooks.configs.flat.recommended,
    {
      rules: {
        'no-restricted-globals': ['error', 'document', 'window', 'localStorage'],
      },
    },
  );
}
