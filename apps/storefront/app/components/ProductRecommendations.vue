<script setup lang="ts">
const props = defineProps<{ productId: number }>()
const { t } = useI18n()

const { data } = await useProductRecommendations({
  params: () => ({ id: props.productId }),
  key: `recommendations-${props.productId}`,
})
</script>

<template>
  <section v-if="data?.length" aria-labelledby="recommendations" class="mt-16">
    <h2 id="recommendations" class="mb-4 text-xl font-semibold">{{ t('pdp.recommendations') }}</h2>
    <ul class="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4">
      <li v-for="product in data.slice(0, 4)" :key="product.id">
        <ShopProductCard :product="product" />
      </li>
    </ul>
  </section>
</template>
