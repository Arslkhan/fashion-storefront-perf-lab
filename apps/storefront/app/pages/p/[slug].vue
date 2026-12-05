<script setup lang="ts">
import {
  AppButton,
  AppIcon,
  Badge,
  Breadcrumbs,
  IconButton,
  ImageGallery,
  PriceTag,
  SizePicker,
} from '@shop/ui'

const route = useRoute()
const { t, locale } = useI18n()
const { isBaseline } = usePerfMode()
const localePath = useLocalePath()
const { categoryLabel, colourLabel } = useLabels()
const ui = useUiStore()
const NuxtLink = resolveComponent('NuxtLink')
const basket = useBasket()
const wishlist = useWishlist()

const id = computed(() => Number(String(route.params.slug).split('-').pop()))
if (!Number.isInteger(id.value)) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })
}

const { data: product, error } = await useProduct({
  params: () => ({ id: id.value }),
  key: `product-${id.value}`,
})
if (error.value || !product.value) {
  throw createError({ statusCode: 404, statusMessage: 'Product not found', fatal: true })
}

const p = computed(() => product.value!)
const images = computed(() => p.value.images.map(toCardImage))
const sizeOptions = computed(() => toSizeOptions(p.value))
const variantId = ref<string>()
const message = ref<{ type: 'error' | 'ok'; text: string }>()
const adding = ref(false)

usePageSeo({
  title: () => `${p.value.brand.name} ${p.value.name}`,
  description: () => p.value.description.slice(0, 155),
})

const origin = useRuntimeConfig().public.siteUrl
useHead(() => ({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: p.value.name,
        description: p.value.description,
        brand: { '@type': 'Brand', name: p.value.brand.name },
        color: p.value.colour.name,
        material: p.value.material,
        image: p.value.images.map((i) => new URL(i.url, origin).toString()),
        offers: {
          '@type': 'Offer',
          priceCurrency: p.value.price.currency,
          price: (p.value.price.current / 100).toFixed(2),
          availability: p.value.variants.some((v) => v.stock > 0)
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
          url: new URL(route.path, origin).toString(),
        },
      }),
    },
  ],
}))

const crumbs = computed(() => {
  const segments = p.value.categoryPath.split('/').filter(Boolean)
  return [
    { label: t('nav.home'), href: localePath('/') },
    ...segments.map((slug, i) => ({
      label: categoryLabel(slug, slug),
      href: localePath(`/c/${segments.slice(0, i + 1).join('/')}`),
    })),
    { label: p.value.name },
  ]
})

const wishlisted = computed(() => wishlist.has(p.value.id))

async function addToBasket() {
  message.value = undefined
  if (!variantId.value) {
    message.value = { type: 'error', text: t('pdp.selectSize') }
    return
  }
  adding.value = true
  try {
    await basket.addItem(Number(variantId.value))
    message.value = { type: 'ok', text: t('pdp.addedToBasket') }
    ui.basketOpen = true
  } catch (error) {
    message.value = {
      type: 'error',
      text: (error as { statusMessage?: string }).statusMessage ?? t('error.generic'),
    }
  } finally {
    adding.value = false
  }
}
</script>

<template>
  <div>
    <Breadcrumbs
      :link-component="NuxtLink"
      :items="crumbs"
      :label="t('nav.breadcrumb')"
      class="mb-4"
    />
    <div class="grid gap-8 md:grid-cols-2">
      <ImageGallery :images="images" :label="t('pdp.images')">
        <template #image="{ image, priority }">
          <AppImage
            v-bind="image"
            sizes="(min-width: 768px) 50vw, 100vw"
            :priority="priority"
            :preload="priority"
          />
        </template>
      </ImageGallery>

      <div class="flex flex-col gap-4">
        <div>
          <p class="text-sm uppercase tracking-wide text-muted">{{ p.brand.name }}</p>
          <h1 class="text-2xl font-bold">{{ p.name }}</h1>
        </div>
        <PriceTag
          :current="p.price.current"
          :original="p.price.original"
          :discount-percent="p.price.discountPercent"
          :locale="locale"
          :current-label="t('pdp.currentPrice')"
          :original-label="t('pdp.originalPrice')"
        />
        <p class="text-sm text-muted">
          {{ t('pdp.colour') }}: {{ colourLabel(p.colour.id, p.colour.name) }}
        </p>

        <SizePicker
          v-model="variantId"
          :legend="t('pdp.size')"
          :options="sizeOptions"
          :sold-out-label="t('pdp.soldOut')"
        />

        <div class="flex items-center gap-2">
          <AppButton
            size="lg"
            class="flex-1"
            :loading="adding"
            aria-describedby="pdp-message"
            @click="addToBasket"
          >
            {{ t('pdp.addToBasket') }}
          </AppButton>
          <IconButton
            :label="wishlisted ? t('pdp.removeFromWishlist') : t('pdp.addToWishlist')"
            :pressed="wishlisted"
            class="border border-line"
            @click="wishlist.toggle(p.id)"
          >
            <AppIcon :name="wishlisted ? 'heart-filled' : 'heart'" />
          </IconButton>
        </div>
        <!-- Always in the DOM so the live region exists before it is used. -->
        <p
          id="pdp-message"
          :role="message?.type === 'error' ? 'alert' : 'status'"
          :class="['min-h-5 text-sm', message?.type === 'error' ? 'text-sale' : 'text-muted']"
        >
          {{ message?.text }}
        </p>

        <p class="text-sm">{{ p.description }}</p>
        <p class="text-sm text-muted">{{ t('pdp.material') }}: {{ p.material }}</p>
        <Badge v-if="p.price.discountPercent" tone="sale" class="self-start"
          >-{{ p.price.discountPercent }}%</Badge
        >
      </div>
    </div>

    <ProductRecommendations v-if="isBaseline" :product-id="p.id" />
    <LazyProductRecommendations v-else hydrate-on-visible :product-id="p.id" />
  </div>
</template>
