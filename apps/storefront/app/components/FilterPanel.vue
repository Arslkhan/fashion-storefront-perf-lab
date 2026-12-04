<script setup lang="ts">
import type { Facets } from '@shop/storefront-core'
import { FacetGroup, PriceRangeFilter, type PriceRange } from '@shop/ui'

const props = defineProps<{ facets: Facets }>()
const brands = defineModel<string[]>('brands', { required: true })
const sizes = defineModel<string[]>('sizes', { required: true })
const colours = defineModel<string[]>('colours', { required: true })
const price = defineModel<PriceRange>('price', { required: true })

const { t } = useI18n()
const { colourLabel } = useLabels()

const colourOptions = computed(() =>
  props.facets.colour.map((c) => ({ ...c, label: colourLabel(c.value, c.label) })),
)
</script>

<template>
  <div class="flex flex-col gap-5">
    <FacetGroup v-model="brands" :title="t('plp.brand')" :options="facets.brand" />
    <FacetGroup v-model="sizes" :title="t('plp.size')" :options="facets.size" />
    <FacetGroup v-model="colours" :title="t('plp.colour')" :options="colourOptions" />
    <PriceRangeFilter v-model="price" :title="t('plp.price')" :bounds="facets.price" />
  </div>
</template>
