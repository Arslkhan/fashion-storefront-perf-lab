import type { ProductListParams, ProductSummary } from '@shop/storefront-core'

/**
 * Listing products for the PLP. Baseline fetches the full product documents (descriptions,
 * variants, all images) like a naive integration would; optimized asks for sparse card fieldsets.
 * Both end up in the Nuxt payload, so this is the main lever for hydration payload size.
 */
export function usePlpProducts(params: () => ProductListParams) {
  const { isBaseline } = usePerfMode()
  const result = isBaseline
    ? useProducts({ key: 'plp', params })
    : useProductSummaries({ key: 'plp', params })
  return result as unknown as ReturnType<typeof useProductSummaries> & {
    products: ComputedRef<ProductSummary[]>
  }
}
