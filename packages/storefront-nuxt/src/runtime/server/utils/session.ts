const SESSION_ID = /^[A-Za-z0-9-]{16,64}$/

export const isValidSessionId = (value: string | undefined): value is string =>
  value !== undefined && SESSION_ID.test(value)

/**
 * Returns a `Cookie` header with `name` set to `value`, replacing any existing entry.
 * Used so server-side (SSR) RPC calls in the same request already carry a session that was only
 * just created and has not reached the browser yet.
 */
export function upsertCookieHeader(
  header: string | undefined,
  name: string,
  value: string,
): string {
  const kept = (header ?? '')
    .split(';')
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith(`${name}=`))
  return [...kept, `${name}=${value}`].join('; ')
}

/** Only document and RPC requests should start a session; static assets must not set cookies. */
export function startsSession(path: string): boolean {
  if (path.startsWith('/_nuxt/') || path.startsWith('/__nuxt') || path.startsWith('/_ipx/'))
    return false
  if (path.startsWith('/api/') && !path.startsWith('/api/rpc/')) return false
  return !/\.[a-z0-9]{1,8}$/i.test(path)
}
