<script setup lang="ts">
import { formatDiscount, formatPrice } from '@shop/storefront-core'
import { computed } from 'vue'
import Badge from './Badge.vue'

const props = withDefaults(
  defineProps<{
    /** Amounts in cents. */
    current: number
    original?: number | null
    discountPercent?: number | null
    locale: string
    currency?: string
    currentLabel?: string
    originalLabel?: string
  }>(),
  { currency: 'EUR', currentLabel: 'Current price', originalLabel: 'Original price' },
)

const fmt = (cents: number) =>
  formatPrice(cents, { locale: props.locale, currency: props.currency })
const onSale = computed(() => typeof props.original === 'number' && props.original > props.current)
</script>

<template>
  <p class="flex flex-wrap items-baseline gap-x-2 gap-y-1">
    <span class="sr-only">{{ currentLabel }}</span>
    <ins :class="['text-base font-semibold no-underline', onSale && 'text-sale']">{{
      fmt(current)
    }}</ins>
    <template v-if="onSale && typeof original === 'number'">
      <span class="sr-only">{{ originalLabel }}</span>
      <del class="text-sm text-muted">{{ fmt(original) }}</del>
      <Badge v-if="discountPercent" tone="sale">{{
        formatDiscount(discountPercent, locale)
      }}</Badge>
    </template>
  </p>
</template>
