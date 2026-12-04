<script setup lang="ts">
import { type Component } from 'vue'
import AppIcon from './AppIcon.vue'
import IconButton from './IconButton.vue'
import PriceTag from './PriceTag.vue'

export interface ProductCardImage {
  src: string
  alt: string
  /** Intrinsic size; reserves space so the grid never shifts when the image loads. */
  width: number
  height: number
  srcset?: string
  sizes?: string
}

withDefaults(
  defineProps<{
    href: string
    name: string
    brand: string
    image: ProductCardImage
    price: { current: number; original?: number | null; discountPercent?: number | null }
    locale: string
    wishlisted?: boolean
    wishlistLabel?: string
    /** Screen-reader labels for the price, for localisation. */
    priceLabels?: { current: string; original: string }
    /** Above-the-fold images load eagerly with high fetch priority; the rest are lazy. */
    priority?: boolean
    /** Router link component (e.g. `NuxtLink`); defaults to a plain anchor. */
    linkComponent?: string | Component
  }>(),
  { wishlistLabel: 'Add to wishlist', linkComponent: 'a' },
)

defineEmits<{ 'toggle-wishlist': [] }>()
</script>

<template>
  <article class="group relative flex flex-col gap-2">
    <div
      class="relative overflow-hidden rounded-md bg-subtle"
      :style="{ aspectRatio: `${image.width} / ${image.height}` }"
    >
      <slot name="media">
        <img
          :src="image.src"
          :srcset="image.srcset"
          :sizes="image.sizes"
          :alt="image.alt"
          :width="image.width"
          :height="image.height"
          :loading="priority ? 'eager' : 'lazy'"
          :fetchpriority="priority ? 'high' : 'auto'"
          decoding="async"
          class="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </slot>
      <div class="absolute right-1 top-1 z-10">
        <IconButton
          :label="wishlistLabel"
          :pressed="wishlisted"
          class="bg-surface/80"
          @click="$emit('toggle-wishlist')"
        >
          <AppIcon :name="wishlisted ? 'heart-filled' : 'heart'" />
        </IconButton>
      </div>
    </div>
    <div class="flex flex-col gap-0.5">
      <p class="text-xs uppercase tracking-wide text-muted">{{ brand }}</p>
      <h3 class="text-sm font-medium">
        <!-- The link's ::after covers the whole card, so the heart stays a sibling, not a child. -->
        <component
          :is="linkComponent"
          :href="href"
          class="after:absolute after:inset-0 hover:underline"
        >
          {{ name }}
        </component>
      </h3>
      <PriceTag
        :current="price.current"
        :original="price.original"
        :discount-percent="price.discountPercent"
        :locale="locale"
        :current-label="priceLabels?.current"
        :original-label="priceLabels?.original"
      />
    </div>
  </article>
</template>
