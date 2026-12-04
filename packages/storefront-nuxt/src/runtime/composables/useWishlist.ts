import { computed } from 'vue'
import { useRpc, type UseRpcOptions } from './useRpc'
import { useRpcCall } from './useRpcCall'
import { withExtras } from './withExtras'

/** Wishlist state shared across components, same pattern as `useBasket`. */
export function useWishlist(options: UseRpcOptions<'getWishlist'> = {}) {
  const call = useRpcCall()
  const asyncData = useRpc('getWishlist', 'wishlist', undefined, { watch: [], ...options })
  const { data } = asyncData

  const productIds = computed(() => data.value?.productIds ?? [])
  const has = (productId: number) => productIds.value.includes(productId)

  async function add(productId: number) {
    data.value = await call('addItemToWishlist', { productId })
  }
  async function remove(productId: number) {
    data.value = await call('removeItemFromWishlist', { productId })
  }

  return withExtras(asyncData, {
    products: computed(() => data.value?.products ?? []),
    productIds,
    count: computed(() => productIds.value.length),
    has,
    add,
    remove,
    /** Safe to destructure; does not rely on `this`. */
    toggle: (productId: number) => (has(productId) ? remove(productId) : add(productId)),
  })
}
