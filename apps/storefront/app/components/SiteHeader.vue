<script setup lang="ts">
import { AppIcon, IconButton } from '@shop/ui'

const { t } = useI18n()
const localePath = useLocalePath()
const { categoryLabel } = useLabels()
const ui = useUiStore()
const basket = useBasket()
const wishlist = useWishlist()
const { data: tree } = useCategoryTree()
const link =
  'inline-flex min-h-(--min-target) items-center rounded px-3 text-sm font-medium hover:bg-subtle'
</script>

<template>
  <header class="border-b border-line">
    <div
      class="mx-auto flex max-w-screen-xl flex-wrap items-center gap-x-1 px-4 py-1 sm:flex-nowrap sm:gap-x-2 sm:py-2"
    >
      <NuxtLink
        :to="localePath('/')"
        class="mr-auto whitespace-nowrap text-lg font-bold tracking-tight sm:mr-4"
      >
        {{ t('shop.name') }}
      </NuxtLink>
      <nav
        :aria-label="t('a11y.mainNav')"
        class="order-last w-full sm:order-none sm:w-auto sm:flex-1"
      >
        <ul class="flex gap-1">
          <li v-for="c in tree ?? []" :key="c.id">
            <NuxtLink :to="localePath(`/c${c.path}`)" :class="link">
              {{ categoryLabel(c.slug, c.name) }}
            </NuxtLink>
          </li>
        </ul>
      </nav>
      <LocaleSwitcher />
      <NuxtLink
        :to="localePath('/wishlist')"
        :aria-label="`${t('nav.wishlist')} (${wishlist.count.value})`"
        class="relative inline-flex size-(--min-target) items-center justify-center rounded-full hover:bg-subtle"
      >
        <AppIcon name="heart" />
        <span
          v-if="wishlist.count.value"
          class="absolute right-0 top-0 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] leading-4 text-accent-contrast"
          aria-hidden="true"
        >
          {{ wishlist.count.value }}
        </span>
      </NuxtLink>
      <div class="relative">
        <IconButton
          :label="t('nav.openBasket', { count: basket.count.value }, basket.count.value)"
          @click="ui.basketOpen = true"
        >
          <AppIcon name="bag" />
        </IconButton>
        <span
          v-if="basket.count.value"
          class="pointer-events-none absolute right-0 top-0 min-w-4 rounded-full bg-accent px-1 text-center text-[10px] leading-4 text-accent-contrast"
          aria-hidden="true"
        >
          {{ basket.count.value }}
        </span>
      </div>
    </div>
  </header>
</template>
