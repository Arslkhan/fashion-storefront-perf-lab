<script setup lang="ts">
import { BasketLine } from '@shop/ui'

const { t, locale } = useI18n()
const localePath = useLocalePath()
const basket = useBasket()
const NuxtLink = resolveComponent('NuxtLink')
const errorMessage = ref('')

async function run(action: () => Promise<void>) {
  errorMessage.value = ''
  try {
    await action()
  } catch (error) {
    errorMessage.value = (error as { statusMessage?: string }).statusMessage ?? t('error.generic')
  }
}
</script>

<template>
  <div>
    <p v-if="errorMessage" role="alert" class="my-2 rounded bg-subtle p-2 text-sm text-sale">
      {{ t('basket.error', { message: errorMessage }) }}
    </p>
    <p v-if="!basket.items.value.length" class="py-6 text-sm text-muted">{{ t('basket.empty') }}</p>
    <ul v-else :aria-label="t('basket.items')" class="divide-y divide-line">
      <BasketLine
        v-for="item in basket.items.value"
        :key="item.id"
        :link-component="NuxtLink"
        :name="item.product.name"
        :brand="item.product.brand.name"
        :href="localePath(`/p/${item.product.slug}`)"
        :size="item.size"
        :colour="item.product.colour.name"
        :image="
          item.product.image
            ? toCardImage(item.product.image)
            : { src: '', alt: '', width: 80, height: 100 }
        "
        :price="item.product.price"
        :max-quantity="10"
        :locale="locale"
        :remove-label="t('basket.remove')"
        :price-labels="{ current: t('pdp.currentPrice'), original: t('pdp.originalPrice') }"
        :quantity="item.quantity"
        @update:quantity="(q: number) => run(() => basket.updateItem(item.id, q))"
        @remove="run(() => basket.removeItem(item.id))"
      />
    </ul>
  </div>
</template>
