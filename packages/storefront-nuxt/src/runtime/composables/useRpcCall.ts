import type { RpcMethodName, RpcMethodParameters, RpcMethodReturnType } from '@shop/storefront-core'
import { useRequestFetch } from 'nuxt/app'

export type RpcCall = <N extends RpcMethodName>(
  method: N,
  ...params: RpcMethodParameters<N> extends void
    ? [params?: undefined]
    : [params: RpcMethodParameters<N>]
) => Promise<RpcMethodReturnType<N>>

/**
 * Imperative RPC call, the `$fetch` counterpart of `useRpc`. During SSR it runs in-process and
 * forwards the visitor's cookies; in the browser it posts to `/api/rpc/:method`.
 */
export function useRpcCall(): RpcCall {
  // Untyped on purpose: route typing would tie this package to the host app's generated routes.
  const fetcher = useRequestFetch() as unknown as (
    url: string,
    opts: { method: 'POST'; body: unknown },
  ) => Promise<unknown>
  return ((method: RpcMethodName, params?: unknown) =>
    fetcher(`/api/rpc/${method}`, { method: 'POST', body: params ?? {} })) as RpcCall
}
