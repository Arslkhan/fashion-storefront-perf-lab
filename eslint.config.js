import base from '@shop/eslint-config'
import vue from '@shop/eslint-config/vue'
import prettier from 'eslint-config-prettier'

// The Nuxt app lints itself (see apps/storefront/eslint.config.mjs) with @nuxt/eslint.
export default [
  { ignores: ['apps/storefront/**'] },
  ...base,
  ...vue,
  prettier,
  {
    // Node CLI scripts and Lighthouse CI configs (CommonJS is what `lhci` loads).
    files: ['tooling/perf/**/*.{mjs,cjs}'],
    rules: { 'no-console': 'off', '@typescript-eslint/no-require-imports': 'off' },
  },
]
