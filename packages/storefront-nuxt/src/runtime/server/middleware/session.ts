import { randomUUID } from 'node:crypto'
import { defineEventHandler, getCookie, getRequestURL, setCookie } from 'h3'
import { useRuntimeConfig } from 'nitropack/runtime'
import { isValidSessionId, startsSession, upsertCookieHeader } from '../utils/session'

declare module 'h3' {
  interface H3EventContext {
    storefrontSession?: string
  }
}

export default defineEventHandler((event) => {
  const { cookieName, maxAge } = useRuntimeConfig(event).storefront.session
  let id = getCookie(event, cookieName)

  if (!isValidSessionId(id)) {
    if (!startsSession(getRequestURL(event).pathname)) return
    id = randomUUID()
    setCookie(event, cookieName, id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: !import.meta.dev,
      path: '/',
      maxAge,
    })
    event.node.req.headers.cookie = upsertCookieHeader(
      event.node.req.headers.cookie,
      cookieName,
      id,
    )
  }
  event.context.storefrontSession = id
})
