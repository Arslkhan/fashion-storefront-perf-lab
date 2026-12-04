<script setup lang="ts">
const { t } = useI18n()
const wishlist = useWishlist()
usePageSeo({ title: () => t('wishlist.title'), noindex: true })
</script>

<template>
  <div>
    <h1 class="text-2xl font-bold">{{ t('wishlist.title') }}</h1>
    <p class="mb-4 text-sm text-muted" aria-live="polite">
      {{ t('wishlist.count', { count: wishlist.count.value }) }}
    </p>
    <p v-if="!wishlist.products.value.length" class="py-8 text-muted">{{ t('wishlist.empty') }}</p>
    <ul v-else class="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 xl:grid-cols-4">
      <li v-for="product in wishlist.products.value" :key="product.id">
        <ShopProductCard :product="product" />
      </li>
    </ul>
  </div>
</template>
