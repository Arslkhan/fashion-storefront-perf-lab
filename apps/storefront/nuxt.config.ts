import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@shop/storefront-nuxt', '@nuxtjs/i18n', '@nuxt/image', '@pinia/nuxt', '@nuxt/eslint'],

  css: ['@shop/ui/styles.css'],
  vite: { plugins: [tailwindcss()] },
  build: { transpile: ['@shop/ui', '@shop/storefront-core'] },

  runtimeConfig: {
    public: {
      // Overridable with NUXT_PUBLIC_SITE_URL. Used for canonical and hreflang URLs.
      siteUrl: 'http://localhost:3000',
    },
  },

  // Overridable with NUXT_STOREFRONT_API_BASE_URL.
  storefront: { api: { baseUrl: 'http://localhost:4000' } },

  i18n: {
    strategy: 'prefix',
    defaultLocale: 'de',
    detectBrowserLanguage: false,
    locales: [
      { code: 'de', language: 'de-DE', name: 'Deutsch', file: 'de.json' },
      { code: 'en', language: 'en-GB', name: 'English', file: 'en.json' },
    ],
  },

  image: {
    provider: 'mock',
    providers: { mock: { provider: '~/providers/mock' } },
  },

  app: {
    head: {
      titleTemplate: '%s · Linden & Row',
      meta: [{ name: 'viewport', content: 'width=device-width, initial-scale=1' }],
    },
  },
})
