import {
  buildAlternateLinks,
  buildCanonicalUrl,
  stripLocalePrefix,
  type LocaleDefinition,
} from '@shop/storefront-core'

/**
 * Title, description, canonical URL and hreflang alternates for the current page.
 * Filter and sort parameters never enter the canonical URL; `noindex` is for thin filtered views.
 */
export function usePageSeo(options: {
  title: MaybeRefOrGetter<string>
  description?: MaybeRefOrGetter<string | undefined>
  noindex?: MaybeRefOrGetter<boolean>
}) {
  const route = useRoute()
  const { locales, defaultLocale } = useI18n()
  const origin = useRuntimeConfig().public.siteUrl

  const defs = computed<LocaleDefinition[]>(() =>
    locales.value.map((l) => ({ code: l.code, iso: l.language ?? l.code })),
  )

  useHead(() => {
    const { path } = stripLocalePrefix(route.path, defs.value)
    const query = Object.fromEntries(
      Object.entries(route.query).map(([k, v]) => [k, Array.isArray(v) ? v[0]! : (v ?? undefined)]),
    ) as Record<string, string | undefined>
    return {
      link: [
        { rel: 'canonical', href: buildCanonicalUrl({ origin, path: route.path, query }) },
        ...buildAlternateLinks({
          origin,
          path,
          locales: defs.value,
          defaultLocale: defaultLocale,
        }).map((a) => ({ rel: 'alternate' as const, hreflang: a.hreflang, href: a.href })),
      ],
    }
  })

  useSeoMeta({
    title: options.title,
    description: options.description,
    robots: () => (toValue(options.noindex) ? 'noindex, follow' : 'index, follow'),
  })
}
