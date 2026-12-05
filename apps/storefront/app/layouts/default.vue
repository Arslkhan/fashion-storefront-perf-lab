<script setup lang="ts">
import { UspBar } from '@shop/ui'

const { t, tm, rt } = useI18n()
const { isBaseline } = usePerfMode()
const messages = computed(() => (tm('usp') as string[]).map((m) => rt(m)))

// Resolve shared header data together so SSR waits once, and the header renders with final content.
await Promise.all([useBasket(), useWishlist(), useCategoryTree()])
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2"
    >
      {{ t('a11y.skipToContent') }}
    </a>
    <!-- Baseline: rendered only after hydration, so it pushes the page down (layout shift). -->
    <ClientOnly v-if="isBaseline">
      <UspBar :messages="messages" :label="t('a11y.shopBenefits')" />
    </ClientOnly>
    <UspBar v-else :messages="messages" :label="t('a11y.shopBenefits')" />
    <SiteHeader />
    <main id="main" class="mx-auto w-full max-w-screen-xl flex-1 px-4 py-6">
      <slot />
    </main>
    <SiteFooter v-if="isBaseline" />
    <LazySiteFooter v-else hydrate-on-visible />
    <MiniBasket />
  </div>
</template>
