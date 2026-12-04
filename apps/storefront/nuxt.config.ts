export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  modules: ['@shop/storefront-nuxt'],
  // Overridable with NUXT_STOREFRONT_API_BASE_URL.
  storefront: { api: { baseUrl: 'http://localhost:4000' } },
})
