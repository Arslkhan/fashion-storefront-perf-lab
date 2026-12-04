import type { RpcMethodName, RpcMethodParameters, RpcMethodReturnType } from '@shop/storefront-core'
import { useAsyncData, type AsyncDataOptions } from 'nuxt/app'
import { toValue, type MaybeRefOrGetter } from 'vue'
import { useRpcCall } from './useRpcCall'

export type UseRpcOptions<N extends RpcMethodName> = AsyncDataOptions<
  RpcMethodReturnType<N>,
  RpcMethodReturnType<N>
>

/**
 * Declarative RPC call for pages and components, a thin wrapper around `useAsyncData`.
 *
 * @param method RPC method name (runs on the server).
 * @param key Unique cache key. Calls with the same key share one request and one payload entry.
 * @param params Parameters; may be a ref or getter, in which case a change refetches.
 */
export function useRpc<N extends RpcMethodName>(
  method: N,
  key: string,
  params?: MaybeRefOrGetter<RpcMethodParameters<N>>,
  options: UseRpcOptions<N> = {},
) {
  const call = useRpcCall()
  return useAsyncData<RpcMethodReturnType<N>>(
    key,
    () => call(method, ...([toValue(params)] as never)),
    { watch: [() => toValue(params)], ...options },
  )
}
