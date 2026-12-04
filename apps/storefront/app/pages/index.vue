<script setup lang="ts">
// Temporary page that exercises the module end to end; replaced when the real pages land.
const { products, pagination } = await useProducts({
  params: { categoryPath: '/women/clothing', perPage: 4, sort: 'price-asc' },
})
const basket = await useBasket()
</script>

<template>
  <main>
    <h1>Storefront module check</h1>
    <p data-test="total">{{ pagination?.total }} products</p>
    <p data-test="basket">Basket: {{ basket.count.value }}</p>
    <ul>
      <li v-for="p in products" :key="p.id">{{ p.name }}</li>
    </ul>
    <button @click="basket.addItem(products[0]!.variants.find((v) => v.stock > 0)!.id)">
      Add first
    </button>
  </main>
</template>
