import { computed } from 'vue'
import { useRpc, type UseRpcOptions } from './useRpc'
import { useRpcCall } from './useRpcCall'
import { withExtras } from './withExtras'

/**
 * Basket state shared by every component that calls it (one key, one request). Mutations update
 * the shared state with the server's response, so the mini basket and basket page stay in sync.
 */
export function useBasket(options: UseRpcOptions<'getBasket'> = {}) {
  const call = useRpcCall()
  const asyncData = useRpc('getBasket', 'basket', undefined, { watch: [], ...options })
  const { data } = asyncData

  return withExtras(asyncData, {
    items: computed(() => data.value?.items ?? []),
    count: computed(() => data.value?.itemCount ?? 0),
    subtotal: computed(() => data.value?.subtotal ?? 0),
    async addItem(variantId: number, quantity = 1) {
      data.value = await call('addItemToBasket', { variantId, quantity })
    },
    async updateItem(itemId: string, quantity: number) {
      data.value = await call('updateBasketItem', { itemId, quantity })
    },
    async removeItem(itemId: string) {
      data.value = await call('removeItemFromBasket', { itemId })
    },
    async clear() {
      data.value = await call('clearBasket')
    },
  })
}
