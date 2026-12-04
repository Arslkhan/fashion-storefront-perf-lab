<script setup lang="ts">
import { BrandCarousel, CategoryTile, HeroBanner } from '@shop/ui'

const { t } = useI18n()
const localePath = useLocalePath()
const { categoryLabel } = useLabels()
const NuxtLink = resolveComponent('NuxtLink')

const { data: brands } = await useBrands()
usePageSeo({ title: () => t('home.title'), description: () => t('home.description') })

const hero = { src: '/api/images/navy/7-0.svg', alt: '', width: 1600, height: 700 }
const tiles = [
  { slug: 'women', path: '/c/women', colour: 'beige', n: 12 },
  { slug: 'men', path: '/c/men', colour: 'navy', n: 31 },
  { slug: 'shoes', path: '/c/women/shoes', colour: 'brown', n: 5 },
  { slug: 'accessories', path: '/c/women/accessories', colour: 'green', n: 9 },
].map((tile) => ({
  ...tile,
  image: { src: `/api/images/${tile.colour}/${tile.n}-0.svg`, alt: '', width: 400, height: 500 },
}))
</script>

<template>
  <div class="flex flex-col gap-12">
    <HeroBanner :title="t('home.heroTitle')" :subtitle="t('home.heroSubtitle')" :image="hero">
      <template #media>
        <AppImage v-bind="hero" sizes="100vw" priority preload />
      </template>
      <template #actions>
        <NuxtLink
          :to="localePath('/c/women')"
          class="inline-flex min-h-12 items-center rounded-md bg-surface px-6 font-medium text-ink hover:bg-subtle"
        >
          {{ t('home.heroCta') }}
        </NuxtLink>
      </template>
    </HeroBanner>

    <section aria-labelledby="home-categories">
      <h2 id="home-categories" class="mb-4 text-xl font-semibold">{{ t('home.categories') }}</h2>
      <ul class="grid grid-cols-2 gap-3 md:grid-cols-4">
        <li v-for="tile in tiles" :key="tile.slug">
          <CategoryTile
            :link-component="NuxtLink"
            :href="localePath(tile.path)"
            :label="categoryLabel(tile.slug, tile.slug)"
            :image="tile.image"
          >
            <template #media>
              <AppImage v-bind="tile.image" sizes="(min-width: 768px) 25vw, 50vw" />
            </template>
          </CategoryTile>
        </li>
      </ul>
    </section>

    <section v-if="brands?.length" aria-labelledby="home-brands">
      <h2 id="home-brands" class="mb-4 text-xl font-semibold">{{ t('home.brands') }}</h2>
      <BrandCarousel
        :link-component="NuxtLink"
        :brands="
          brands.map((b) => ({
            name: b.name,
            href: localePath({ path: '/c/women', query: { brand: b.slug } }),
          }))
        "
        :label="t('home.brands')"
      />
    </section>
  </div>
</template>
