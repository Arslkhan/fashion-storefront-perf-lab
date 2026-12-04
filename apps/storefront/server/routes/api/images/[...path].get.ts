import { proxyRequest } from 'h3'

/** Same-origin proxy for placeholder images so the browser never talks to the mock API directly. */
export default defineEventHandler((event) => {
  const { baseUrl } = useRuntimeConfig(event).storefront.api
  const path = getRouterParam(event, 'path') ?? ''
  const search = getRequestURL(event).search
  return proxyRequest(event, `${baseUrl}/api/images/${path}${search}`)
})
