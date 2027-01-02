import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

const eslintConfig = [
  ...nextVitals,
  ...nextTypescript,

  {
    rules: {
      '@typescript-eslint/ban-ts-comment': 'warn',
      '@typescript-eslint/no-empty-object-type': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
      '@typescript-eslint/no-unused-vars': [
        'warn',
        {
          vars: 'all',
          args: 'after-used',
          ignoreRestSiblings: false,
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^(_|ignore)',
        },
      ],
    },
  },
  {
    // CMS se prenosi u druge projekte, pa ne smije ovisiti o ovome (src/cms/README.md)
    files: ['src/cms/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              regex: '^@/(?!cms\\.config$|access$|i18n/|components/Picture$|lib/phone$)',
              message: 'CMS ne smije znati za projekt; podatak dodaj u cms.config.ts.',
            },
            { regex: '^(\\.\\./){2,}', message: 'Ne izlazi iz src/cms.' },
          ],
        },
      ],
    },
  },
  {
    ignores: [
      '.next/',
      'e2e/',
      'src/migrations/',
      'playwright.config.ts',
      'src/payload-types.ts',
      'src/payload-generated-schema.ts',
    ],
  },
]

export default eslintConfig
