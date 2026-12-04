import type { Category, Product } from './types'

export interface LocaleDefinition {
  /** URL prefix, e.g. `de`. */
  code: string
  /** BCP 47 tag used for hreflang and Intl, e.g. `de-DE`. */
  iso: string
}

const trimSlashes = (s: string) => s.replace(/^\/+|\/+$/g, '')

export const getProductPath = (product: Pick<Product, 'slug'>, locale?: string) =>
  `${locale ? `/${locale}` : ''}/p/${product.slug}`

export const getCategoryPagePath = (category: Pick<Category, 'path'>, locale?: string) =>
  `${locale ? `/${locale}` : ''}/c${category.path}`

/** Inverse of `getCategoryPagePath` for the part after `/c`. */
export const categoryPathFromRoute = (segments: string | string[] | undefined): string =>
  `/${(Array.isArray(segments) ? segments : [segments ?? '']).map(trimSlashes).filter(Boolean).join('/')}`

export function stripLocalePrefix(
  path: string,
  locales: readonly LocaleDefinition[],
): { locale: string | undefined; path: string } {
  const [, first = '', ...rest] = path.split('/')
  const match = locales.find((l) => l.code === first)
  if (!match) return { locale: undefined, path: path || '/' }
  return { locale: match.code, path: `/${rest.join('/')}` }
}

export const withLocalePrefix = (path: string, locale: string) =>
  `/${locale}${path === '/' ? '' : path}`

export interface CanonicalOptions {
  origin: string
  /** Path including the locale prefix. */
  path: string
  query?: Record<string, string | undefined>
  /** Query parameters that change the content and therefore stay in the canonical URL. */
  keep?: readonly string[]
}

/**
 * Canonical URL: filters, sorting and tracking parameters are dropped so every filter combination
 * points at the base listing. Only `keep` params survive (default: `page`, and only above 1).
 */
export function buildCanonicalUrl({ origin, path, query = {}, keep = ['page'] }: CanonicalOptions) {
  const url = new URL(path.replace(/\/+$/, '') || '/', origin)
  for (const name of keep) {
    const value = query[name]
    if (value === undefined || value === '') continue
    if (name === 'page' && Number(value) <= 1) continue
    url.searchParams.set(name, value)
  }
  return url.toString()
}

export interface AlternateLink {
  hreflang: string
  href: string
}

/** One `hreflang` entry per locale plus `x-default`, built from the locale-less path. */
export function buildAlternateLinks(options: {
  origin: string
  /** Path without locale prefix. */
  path: string
  locales: readonly LocaleDefinition[]
  defaultLocale: string
}): AlternateLink[] {
  const { origin, path, locales, defaultLocale } = options
  const href = (code: string) => new URL(withLocalePrefix(path, code), origin).toString()
  const links = locales.map((l) => ({ hreflang: l.iso, href: href(l.code) }))
  return [...links, { hreflang: 'x-default', href: href(defaultLocale) }]
}
