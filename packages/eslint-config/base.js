// @ts-check
import js from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * Strict, type-aware rules shared by every TypeScript package.
 * @param {{ tsconfigRootDir: string }} options the consuming package's directory (import.meta.dirname)
 */
export function base({ tsconfigRootDir }) {
  return tseslint.config(
    { ignores: ['dist/**', 'coverage/**', '.turbo/**'] },
    js.configs.recommended,
    ...tseslint.configs.strictTypeChecked,
    ...tseslint.configs.stylisticTypeChecked,
    {
      languageOptions: {
        parserOptions: {
          projectService: { allowDefaultProject: ['*.js', '*.mjs'] },
          tsconfigRootDir,
        },
      },
      rules: {
        '@typescript-eslint/no-explicit-any': 'error',
        '@typescript-eslint/consistent-type-imports': [
          'error',
          { fixStyle: 'inline-type-imports' },
        ],
        '@typescript-eslint/consistent-type-exports': 'error',
        'no-restricted-syntax': [
          'error',
          {
            selector: 'ExportDefaultDeclaration',
            message: 'Use named exports: public APIs are explicit and tree-shakable.',
          },
        ],
      },
    },
    {
      files: ['**/*.js', '**/*.mjs', '**/*.config.ts'],
      ...tseslint.configs.disableTypeChecked,
    },
    {
      files: ['**/*.config.ts', '**/*.config.js', '**/*.config.mjs'],
      rules: { 'no-restricted-syntax': 'off' },
    },
  );
}
