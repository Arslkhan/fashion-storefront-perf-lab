import {
  createError,
  getHeader,
  getValidatedQuery,
  getValidatedRouterParams,
  readValidatedBody,
} from 'h3'
import type { H3Event } from 'h3'
import type { ZodType, z } from 'zod'
import { StoreError } from './store'

const fail = (error: unknown): never => {
  if (error instanceof StoreError) {
    throw createError({ statusCode: error.status, statusMessage: error.message })
  }
  throw error
}

export const parseQuery = <T extends ZodType>(event: H3Event, schema: T) =>
  getValidatedQuery(event, (data) => schema.parse(data) as z.output<T>)

export const parseParams = <T extends ZodType>(event: H3Event, schema: T) =>
  getValidatedRouterParams(event, (data) => schema.parse(data) as z.output<T>)

export const parseBody = <T extends ZodType>(event: H3Event, schema: T) =>
  readValidatedBody(event, (data) => schema.parse(data) as z.output<T>)

/** Runs a store operation, translating `StoreError` into an HTTP error. */
export const guard = <T>(fn: () => T): T => {
  try {
    return fn()
  } catch (error) {
    return fail(error)
  }
}

/** Session id from `x-session-id`; the storefront server forwards its own session here. */
export const sessionId = (event: H3Event): string => {
  const id = getHeader(event, 'x-session-id')
  if (!id || id.length > 128) {
    throw createError({ statusCode: 400, statusMessage: 'Missing or invalid x-session-id header' })
  }
  return id
}
