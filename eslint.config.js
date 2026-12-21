import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'

const shared = {
  languageOptions: {
    ecmaVersion: 'latest',
    globals: { ...globals.browser, ...globals.node },
    parserOptions: { ecmaFeatures: { jsx: true }, sourceType: 'module' },
  },
  plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
}

export default [
  { ignores: ['dist'] },
  {
    ...shared,
    files: ['**/*.{js,jsx}'],
    rules: {
      ...js.configs.recommended.rules,
      ...reactHooks.configs.recommended.rules,
      'no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]' }],
      'react-refresh/only-export-components': 'off',
    },
  },
  ...tseslint.configs.recommended.map((c) => ({ ...c, files: ['**/*.{ts,tsx}'] })),
  {
    ...shared,
    files: ['**/*.{ts,tsx}'],
    languageOptions: { ...shared.languageOptions, parser: tseslint.parser },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': 'off',
    },
  },
]
