import {
  parseFilterState,
  serializeFilterState,
  toggleFacetValue,
  type FilterState,
  type RawQuery,
} from '@shop/storefront-core'

const URL_SYNC_DELAY_MS = 250

/**
 * Filter state for a listing page. The UI reads and writes local state (instant feedback); the URL
 * follows a moment later, so rapid clicks produce one history update and one request, not many.
 * Opening a URL, or going back/forward, loads that state.
 */
export function usePlpFilters() {
  const route = useRoute()
  const router = useRouter()

  const filters = ref<FilterState>(parseFilterState(route.query as RawQuery))
  const key = (state: FilterState) => JSON.stringify(serializeFilterState(state))

  let timer: ReturnType<typeof setTimeout> | undefined
  const syncUrl = () => {
    timer = undefined
    if (key(filters.value) === key(parseFilterState(route.query as RawQuery))) return
    void router.replace({ query: serializeFilterState(filters.value) })
  }

  function set(next: FilterState) {
    filters.value = next
    clearTimeout(timer)
    timer = setTimeout(syncUrl, URL_SYNC_DELAY_MS)
  }

  // Back/forward or a link to another filter combination.
  watch(
    () => route.query,
    (query) => {
      if (timer) return // a local change is about to be written; don't overwrite it
      const parsed = parseFilterState(query as RawQuery)
      if (key(parsed) !== key(filters.value)) filters.value = parsed
    },
  )

  onBeforeUnmount(() => clearTimeout(timer))

  const model = <K extends 'brands' | 'sizes' | 'colours'>(facet: K) =>
    computed({
      get: () => filters.value[facet],
      set: (values: string[]) => {
        // Express any multi-value change as toggles so page resets stay in one place.
        const current = filters.value[facet]
        const changed = [...new Set([...current, ...values])].find(
          (v) => current.includes(v) !== values.includes(v),
        )
        if (changed !== undefined) set(toggleFacetValue(filters.value, facet, changed))
      },
    })

  return {
    filters,
    set,
    brands: model('brands'),
    sizes: model('sizes'),
    colours: model('colours'),
    clear: () =>
      set({
        ...filters.value,
        brands: [],
        sizes: [],
        colours: [],
        priceMin: undefined,
        priceMax: undefined,
        page: 1,
      }),
  }
}
