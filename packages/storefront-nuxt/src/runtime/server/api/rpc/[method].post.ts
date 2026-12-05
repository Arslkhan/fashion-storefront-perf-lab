import { isRpcMethodName, rpcMethods, type RpcContext } from '@shop/storefront-core'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'
import { createRpcContext, getTelemetry, toHttpError } from '../../utils/context'

type AnyRpcMethod = (params: unknown, ctx: RpcContext) => Promise<unknown>

/** `POST /api/rpc/:method`, the browser-side entry to the server-only RPC methods. */
export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'method') ?? ''
  if (!isRpcMethodName(name)) {
    throw createError({ statusCode: 404, statusMessage: `Unknown RPC method "${name}"` })
  }
  const params = await readBody(event)
  try {
    const telemetry = await getTelemetry(useRuntimeConfig(event).storefront.telemetry.enabled)
    return await telemetry.span(
      `rpc ${name}`,
      { 'rpc.system': 'storefront', 'rpc.method': name },
      async () => (rpcMethods[name] as AnyRpcMethod)(params, await createRpcContext(event)),
    )
  } catch (error) {
    throw toHttpError(error)
  }
})
