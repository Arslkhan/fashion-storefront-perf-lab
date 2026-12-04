<script setup lang="ts">
import { formatPrice } from '@shop/storefront-core'
import { AppButton } from '@shop/ui'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const basket = useBasket()
usePageSeo({ title: () => t('basket.title'), noindex: true })
</script>

<template>
  <div class="mx-auto max-w-2xl">
    <h1 class="mb-4 text-2xl font-bold">{{ t('basket.title') }}</h1>
    <BasketList />
    <div v-if="basket.items.value.length" class="mt-6 border-t border-line pt-4">
      <p class="flex justify-between text-base font-semibold">
        <span>{{ t('basket.subtotal') }}</span>
        <span>{{ formatPrice(basket.subtotal.value, { locale }) }}</span>
      </p>
      <p class="mt-1 text-xs text-muted">{{ t('basket.checkoutNote') }}</p>
      <div class="mt-4 flex gap-3">
        <AppButton size="lg" class="flex-1" disabled>{{ t('basket.checkout') }}</AppButton>
        <AppButton variant="secondary" size="lg" @click="basket.clear()">{{
          t('basket.clear')
        }}</AppButton>
      </div>
    </div>
    <NuxtLink :to="localePath('/')" class="mt-6 inline-block underline">{{
      t('basket.continue')
    }}</NuxtLink>
  </div>
</template>
