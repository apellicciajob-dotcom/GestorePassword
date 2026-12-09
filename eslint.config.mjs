import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';

export default tseslint.config(
  { ignores: ['node_modules', 'dist', 'dist-electron', 'release', 'build', 'coverage'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: { ...reactHooks.configs.recommended.rules },
  },
  {
    files: ['electron/**/*.ts', 'scripts/**/*.mjs', 'tests/**/*.ts', '*.config.{mjs,mts}'],
    languageOptions: { globals: globals.node },
  },
  {
    // Il core deve restare portabile (desktop + Android/WebView): niente API di piattaforma.
    files: ['core/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: ['fs', 'path', 'crypto', 'os', 'buffer'].map((name) => ({
            name,
            message:
              'Il core non può dipendere da API di piattaforma: usare WebCrypto o le porte in core/ports.ts.',
          })),
          patterns: [
            {
              group: ['node:*', 'electron', '@capacitor/*'],
              message: 'Il core non può dipendere da API di piattaforma.',
            },
          ],
        },
      ],
    },
  },
  {
    // Sicurezza: vietato Math.random() ovunque (usare solo crypto CSPRNG).
    files: ['src/**/*.{ts,tsx}', 'electron/**/*.ts', 'core/**/*.ts'],
    rules: {
      'no-restricted-properties': [
        'error',
        {
          object: 'Math',
          property: 'random',
          message: 'Usare crypto (CSPRNG), mai Math.random().',
        },
      ],
      'no-eval': 'error',
      'no-implied-eval': 'error',
    },
  },
);
