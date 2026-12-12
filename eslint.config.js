import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'public/mockServiceWorker.js']),
  {
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    // Reglas propias del proyecto (niveles: "off" / "warn" / "error")
    rules: {
      // Los comentarios deben comenzar con mayúscula (ejemplo de la guía de la semana)
      'capitalized-comments': ['error', 'always', { ignoreConsecutiveComments: true }],
      // Evita dejar console.log olvidados antes de publicar
      'no-console': 'warn',
      // Comparaciones estrictas (=== y !==) para no depender de conversiones de tipo
      eqeqeq: ['error', 'always'],
      // Variables que no se reasignan deben declararse con const, y nunca con var
      'prefer-const': 'error',
      'no-var': 'error',
      // Variables sin uso son error, salvo las que comienzan con "_" (argumentos que se ignoran a propósito)
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
  // Pruebas (Jest): habilita describe, test, expect, jest, etc. y no aplica la regla de Fast Refresh
  {
    files: ['src/__tests__/**', 'src/test-utils/**', 'src/setupTests.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.jest } },
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  // Pruebas E2E (Cypress): habilita describe, it, cy, Cypress, etc. sin desactivar reglas
  {
    files: ['cypress/**/*.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.mocha, cy: 'readonly', Cypress: 'readonly', expect: 'readonly' } },
  },
  // Configuración de Babel en CommonJS (Node)
  {
    files: ['babel.config.cjs'],
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
  },
])
