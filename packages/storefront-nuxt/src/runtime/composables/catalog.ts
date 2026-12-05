import { computed } from 'vue'
import { createRpcComposable, type RpcComposableOptions } from './factory'
import { withExtras } from './withExtras'

export const useCategoryTree = createRpcComposable('getCategoryTree', 'useCategoryTree')
export const useCategoryByPath = createRpcComposable('getCategoryByPath', 'useCategoryByPath')
export const useBrands = createRpcComposable('getBrands', 'useBrands')
export const useProduct = createRpcComposable('getProductById', 'useProduct')
export const useProductRecommendations = createRpcComposable(
  'getRecommendations',
  'useProductRecommendations',
)

/** Facets for a category and filter set, without the product page itself. */
export const useFacets = createRpcComposable('getFacets', 'useFacets')

const listComposable = createRpcComposable('getProducts', 'useProducts')
const summaryComposable = createRpcComposable('getProductSummaries', 'useProductSummaries')

/** Paginated, filtered product list. Adds `products`, `pagination` and `facets` shortcuts. */
export function useProducts(opts: RpcComposableOptions<'getProducts'> = {}) {
  const asyncData = listComposable(opts)
  return withExtras(asyncData, {
    products: computed(() => asyncData.data.value?.products ?? []),
    pagination: computed(() => asyncData.data.value?.pagination),
    facets: computed(() => asyncData.data.value?.facets),
  })
}

/** Like `useProducts` but with sparse product cards, for grids that never show full details. */
export function useProductSummaries(opts: RpcComposableOptions<'getProductSummaries'> = {}) {
  const asyncData = summaryComposable(opts)
  return withExtras(asyncData, {
    products: computed(() => asyncData.data.value?.products ?? []),
    pagination: computed(() => asyncData.data.value?.pagination),
    facets: computed(() => asyncData.data.value?.facets),
  })
}
