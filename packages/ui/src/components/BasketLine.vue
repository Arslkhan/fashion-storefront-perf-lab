<script setup lang="ts">
import type { Component } from 'vue'
import type { ProductCardImage } from './ProductCard.vue'
import PriceTag from './PriceTag.vue'
import QuantityStepper from './QuantityStepper.vue'

withDefaults(
  defineProps<{
    linkComponent?: string | Component
    name: string
    brand: string
    href: string
    size: string
    colour: string
    image: ProductCardImage
    /** Unit price in cents. */
    price: { current: number; original?: number | null; discountPercent?: number | null }
    maxQuantity: number
    locale: string
    removeLabel: string
    priceLabels?: { current: string; original: string }
  }>(),
  { linkComponent: 'a' },
)
const quantity = defineModel<number>('quantity', { required: true })
defineEmits<{ remove: [] }>()
</script>

<template>
  <li class="flex gap-3 py-3">
    <img
      :src="image.src"
      :alt="image.alt"
      :width="image.width"
      :height="image.height"
      loading="lazy"
      decoding="async"
      class="h-24 w-[4.8rem] shrink-0 rounded-md bg-subtle object-cover"
    />
    <div class="flex min-w-0 flex-1 flex-col gap-1">
      <p class="text-xs uppercase tracking-wide text-muted">{{ brand }}</p>
      <component
        :is="linkComponent"
        :href="href"
        class="truncate text-sm font-medium hover:underline"
        >{{ name }}</component
      >
      <p class="text-xs text-muted">{{ size }} · {{ colour }}</p>
      <PriceTag
        :current="price.current"
        :original="price.original"
        :discount-percent="price.discountPercent"
        :locale="locale"
        :current-label="priceLabels?.current"
        :original-label="priceLabels?.original"
      />
      <div class="mt-1 flex items-center justify-between">
        <QuantityStepper v-model="quantity" :max="maxQuantity" />
        <button
          type="button"
          class="min-h-(--min-target) px-2 text-sm underline"
          @click="$emit('remove')"
        >
          {{ removeLabel }}
        </button>
      </div>
    </div>
  </li>
</template>
