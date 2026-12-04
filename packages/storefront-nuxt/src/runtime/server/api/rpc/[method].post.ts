import { isRpcMethodName, rpcMethods, type RpcContext } from '@shop/storefront-core'
import { createError, defineEventHandler, getRouterParam, readBody } from 'h3'
import { createRpcContext, toHttpError } from '../../utils/context'

type AnyRpcMethod = (params: unknown, ctx: RpcContext) => Promise<unknown>

/** `POST /api/rpc/:method`, the browser-side entry to the server-only RPC methods. */
export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'method') ?? ''
  if (!isRpcMethodName(name)) {
    throw createError({ statusCode: 404, statusMessage: `Unknown RPC method "${name}"` })
  }
  const params = await readBody(event)
  try {
    return await (rpcMethods[name] as AnyRpcMethod)(params, createRpcContext(event))
  } catch (error) {
    throw toHttpError(error)
  }
})
