<script setup lang="ts">
import { getProductPath, type ProductSummary } from '@shop/storefront-core'
import { ProductCard } from '@shop/ui'

const props = defineProps<{ product: ProductSummary; priority?: boolean }>()

const localePath = useLocalePath()
const { locale, t } = useI18n()
const wishlist = useWishlist()
const NuxtLink = resolveComponent('NuxtLink')

const image = computed(() => toCardImage(props.product.images[0]!))
const wishlisted = computed(() => wishlist.has(props.product.id))
</script>

<template>
  <ProductCard
    :href="localePath(getProductPath(product))"
    :link-component="NuxtLink"
    :name="product.name"
    :brand="product.brand.name"
    :image="image"
    :price="product.price"
    :locale="locale"
    :priority="priority"
    :wishlisted="wishlisted"
    :price-labels="{ current: t('pdp.currentPrice'), original: t('pdp.originalPrice') }"
    :wishlist-label="wishlisted ? t('pdp.removeFromWishlist') : t('pdp.addToWishlist')"
    @toggle-wishlist="wishlist.toggle(product.id)"
  >
    <template #media>
      <AppImage
        v-bind="image"
        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw"
        :priority="priority"
      />
    </template>
  </ProductCard>
</template>
