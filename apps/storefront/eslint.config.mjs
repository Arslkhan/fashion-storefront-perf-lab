// @ts-check
import base from '@shop/eslint-config'
import vue from '@shop/eslint-config/vue'
import withNuxt from './.nuxt/eslint.config.mjs'

// Nuxt's config knows auto-imports and Nuxt conventions; the shared rules (incl. a11y) layer on top.
export default withNuxt(...base, ...vue).override('nuxt/vue/rules', {
  rules: { 'vue/multi-word-component-names': 'off' },
})
