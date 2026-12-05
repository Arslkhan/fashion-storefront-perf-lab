<script setup lang="ts">
import {
  categoryPathFromRoute,
  countActiveFilters,
  getCategoryPagePath,
  SORT_KEYS,
  toProductListParams,
  type ProductSummary,
  type SortKey,
} from '@shop/storefront-core'
import { formatPrice } from '@shop/storefront-core'
import { AppButton, AppPagination, Breadcrumbs, Drawer, SortSelect } from '@shop/ui'

const PER_PAGE = 24

const route = useRoute()
const { t, locale } = useI18n()
const localePath = useLocalePath()
const { categoryLabel } = useLabels()
const ui = useUiStore()
const NuxtLink = resolveComponent('NuxtLink')

const categoryPath = computed(() => categoryPathFromRoute(route.params.slug))

const { data: category, error } = await useCategoryByPath({
  params: () => ({ path: categoryPath.value }),
})
if (error.value || !category.value) {
  throw createError({ statusCode: 404, statusMessage: 'Category not found', fatal: true })
}

// `products` is declared before the filters so the insights run can read the list in view.
const products = ref<ProductSummary[]>([])
const { insights, refresh: refreshInsights } = usePlpInsights(products)
const plp = usePlpFilters({ onChange: () => void refreshInsights() })
const {
  products: listed,
  pagination,
  facets,
  status,
} = await usePlpProducts(() =>
  toProductListParams(plp.filters.value, { categoryPath: categoryPath.value, perPage: PER_PAGE }),
)
watchEffect(() => (products.value = listed.value))

const title = computed(() => categoryLabel(category.value!.slug, category.value!.name))
const activeFilters = computed(() => countActiveFilters(plp.filters.value))

usePageSeo({
  title,
  description: () =>
    `${title.value} · ${t('plp.results', { count: pagination.value?.total ?? 0 })}`,
  noindex: () => activeFilters.value > 0,
})

const crumbs = computed(() => {
  const segments = categoryPath.value.split('/').filter(Boolean)
  return [
    { label: t('nav.home'), href: localePath('/') },
    ...segments.map((slug, i) => ({
      label: categoryLabel(slug, slug),
      href:
        i < segments.length - 1
          ? localePath(`/c/${segments.slice(0, i + 1).join('/')}`)
          : undefined,
    })),
  ]
})

const sortOptions = SORT_KEYS.map((key) => ({ value: key, label: t(`sort.${key}`) }))
const sort = computed({
  get: () => plp.filters.value.sort,
  set: (value: string) => plp.set({ ...plp.filters.value, sort: value as SortKey, page: 1 }),
})
const price = computed({
  get: () => ({ min: plp.filters.value.priceMin, max: plp.filters.value.priceMax }),
  set: ({ min, max }) => plp.set({ ...plp.filters.value, priceMin: min, priceMax: max, page: 1 }),
})
const page = computed({
  get: () => plp.filters.value.page,
  set: (value: number) => {
    plp.set({ ...plp.filters.value, page: value })
    if (import.meta.client) window.scrollTo({ top: 0 })
  },
})
</script>

<template>
  <div>
    <Breadcrumbs
      :link-component="NuxtLink"
      :items="crumbs"
      :label="t('nav.breadcrumb')"
      class="mb-3"
    />
    <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 class="text-2xl font-bold">{{ title }}</h1>
        <p class="text-sm text-muted" aria-live="polite">
          {{ t('plp.results', { count: pagination?.total ?? 0 }) }}
        </p>
        <p v-if="insights" class="text-sm text-muted" data-testid="plp-insights">
          {{
            t('plp.insights', {
              price: formatPrice(insights.averagePrice, { locale }),
              brand: insights.topBrand,
            })
          }}
        </p>
      </div>
      <div class="flex items-center gap-3">
        <AppButton variant="secondary" class="lg:hidden" @click="ui.filtersOpen = true">
          {{ activeFilters ? t('plp.filtersCount', { count: activeFilters }) : t('plp.filters') }}
        </AppButton>
        <SortSelect v-model="sort" :label="t('plp.sortBy')" :options="sortOptions" />
      </div>
    </div>

    <ul v-if="category?.children.length" class="mb-4 flex flex-wrap gap-2">
      <li v-for="child in category.children" :key="child.id">
        <NuxtLink
          :to="localePath(getCategoryPagePath(child))"
          class="inline-flex min-h-(--min-target) items-center rounded-full border border-line px-4 text-sm hover:bg-subtle"
        >
          {{ categoryLabel(child.slug, child.name) }}
        </NuxtLink>
      </li>
    </ul>

    <div class="grid gap-8 lg:grid-cols-[16rem_1fr]">
      <aside v-if="facets" class="hidden lg:block" :aria-label="t('plp.filters')">
        <FilterPanel
          v-model:brands="plp.brands.value"
          v-model:sizes="plp.sizes.value"
          v-model:colours="plp.colours.value"
          v-model:price="price"
          :facets="facets"
        />
      </aside>

      <section :aria-label="t('plp.productList')" :aria-busy="status === 'pending'">
        <ul
          v-if="products.length"
          :class="[
            'grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 xl:grid-cols-4',
            status === 'pending' && 'opacity-60 transition-opacity',
          ]"
        >
          <li v-for="(product, i) in products" :key="product.id">
            <ShopProductCard :product="product" :priority="i < 4" />
          </li>
        </ul>
        <div v-else class="py-12 text-center">
          <p>{{ t('plp.noResults') }}</p>
          <AppButton class="mt-4" variant="secondary" @click="plp.clear()">{{
            t('plp.clearFilters')
          }}</AppButton>
        </div>

        <div v-if="pagination && pagination.totalPages > 1" class="mt-8 flex justify-center">
          <AppPagination
            v-model:page="page"
            :total-pages="pagination.totalPages"
            :label="t('plp.pagination')"
            :previous-label="t('plp.previousPage')"
            :next-label="t('plp.nextPage')"
            :page-label="(p: number) => t('plp.page', { page: p })"
          />
        </div>
      </section>
    </div>

    <Drawer
      v-model:open="ui.filtersOpen"
      side="left"
      :title="t('plp.filters')"
      :close-label="t('plp.closeFilters')"
    >
      <div class="py-4">
        <FilterPanel
          v-if="facets"
          v-model:brands="plp.brands.value"
          v-model:sizes="plp.sizes.value"
          v-model:colours="plp.colours.value"
          v-model:price="price"
          :facets="facets"
        />
      </div>
      <template #footer>
        <AppButton block @click="ui.filtersOpen = false">
          {{ t('plp.showResults', { count: pagination?.total ?? 0 }) }}
        </AppButton>
      </template>
    </Drawer>
  </div>
</template>
