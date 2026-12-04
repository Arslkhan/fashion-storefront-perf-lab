import base from '@shop/eslint-config'
import vue from '@shop/eslint-config/vue'
import prettier from 'eslint-config-prettier'

// The Nuxt app lints itself (see apps/storefront/eslint.config.mjs) with @nuxt/eslint.
export default [{ ignores: ['apps/storefront/**'] }, ...base, ...vue, prettier]
