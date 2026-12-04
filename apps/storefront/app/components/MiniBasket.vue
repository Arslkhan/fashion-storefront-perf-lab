<script setup lang="ts">
import { formatPrice } from '@shop/storefront-core'
import { AppButton, Drawer } from '@shop/ui'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const ui = useUiStore()
const basket = useBasket()
</script>

<template>
  <Drawer v-model:open="ui.basketOpen" :title="t('basket.title')" :close-label="t('basket.close')">
    <BasketList />
    <template #footer>
      <p class="mb-3 flex justify-between text-sm font-semibold">
        <span>{{ t('basket.subtotal') }}</span>
        <span>{{ formatPrice(basket.subtotal.value, { locale }) }}</span>
      </p>
      <div class="flex flex-col gap-2">
        <NuxtLink
          :to="localePath('/basket')"
          class="inline-flex min-h-12 items-center justify-center rounded-md bg-accent px-6 font-medium text-accent-contrast hover:bg-accent/90"
          @click="ui.basketOpen = false"
        >
          {{ t('basket.viewBasket') }}
        </NuxtLink>
        <AppButton variant="secondary" block @click="ui.basketOpen = false">
          {{ t('basket.continue') }}
        </AppButton>
      </div>
    </template>
  </Drawer>
</template>
