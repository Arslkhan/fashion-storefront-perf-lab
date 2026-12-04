import { defineProvider } from '@nuxt/image/runtime'

/**
 * Image provider for the mock backend's placeholder endpoint, which renders any `w` x `h`.
 * Swapping this file is all it takes to point the shop at a real image CDN.
 */
export default defineProvider({
  getImage: (src, { modifiers }) => {
    const query = new URLSearchParams()
    if (modifiers.width) query.set('w', String(modifiers.width))
    if (modifiers.height) query.set('h', String(modifiers.height))
    const qs = query.toString()
    return { url: qs ? `${src}?${qs}` : src }
  },
})
