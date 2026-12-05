<script setup lang="ts">
import { BrandCarousel } from '@shop/ui'

defineProps<{ brands: { name: string; slug: string }[] }>()

const { t } = useI18n()
const localePath = useLocalePath()
const NuxtLink = resolveComponent('NuxtLink')
</script>

<template>
  <section v-if="brands.length" aria-labelledby="home-brands">
    <h2 id="home-brands" class="mb-4 text-xl font-semibold">{{ t('home.brands') }}</h2>
    <BrandCarousel
      :link-component="NuxtLink"
      :brands="
        brands.map((b) => ({
          name: b.name,
          href: localePath({ path: '/c/women', query: { brand: b.slug } }),
        }))
      "
      :label="t('home.brands')"
    />
  </section>
</template>
