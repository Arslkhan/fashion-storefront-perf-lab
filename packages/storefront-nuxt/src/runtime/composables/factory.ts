import type { RpcMethodName, RpcMethodParameters } from '@shop/storefront-core'
import type { MaybeRefOrGetter } from 'vue'
import { useRpc, type UseRpcOptions } from './useRpc'

/** Options object shared by the keyed composables, mirroring the SCAYLE style. */
export interface RpcComposableOptions<N extends RpcMethodName> {
  params?: MaybeRefOrGetter<RpcMethodParameters<N>>
  options?: UseRpcOptions<N>
  /** Override the default key, e.g. to keep two product lists on one page apart. */
  key?: string
}

export function createRpcComposable<N extends RpcMethodName>(method: N, defaultKey: string) {
  return (opts: RpcComposableOptions<N> = {}) =>
    useRpc(method, opts.key ?? defaultKey, opts.params, opts.options)
}
