import { describe, expect, it } from 'vitest'
import { formatDiscount, formatPrice } from '../src/format'
import {
  buildAlternateLinks,
  buildCanonicalUrl,
  categoryPathFromRoute,
  getCategoryPagePath,
  getProductPath,
  stripLocalePrefix,
  withLocalePrefix,
} from '../src/urls'

const locales = [
  { code: 'de', iso: 'de-DE' },
  { code: 'en', iso: 'en-GB' },
]

describe('formatPrice', () => {
  it('formats cents per locale', () => {
    expect(formatPrice(3999, { locale: 'en-GB' })).toBe('€39.99')
    expect(formatPrice(3999, { locale: 'de-DE' }).replace(/\s/g, ' ')).toBe('39,99 €')
  })

  it('formats discounts as negative percentages', () => {
    expect(formatDiscount(20, 'en-GB')).toBe('-20%')
  })
})

describe('paths', () => {
  it('builds product and category paths', () => {
    expect(getProductPath({ slug: 'x-1' }, 'de')).toBe('/de/p/x-1')
    expect(getCategoryPagePath({ path: '/women/shoes' }, 'en')).toBe('/en/c/women/shoes')
  })

  it('rebuilds a category path from route segments', () => {
    expect(categoryPathFromRoute(['women', 'shoes'])).toBe('/women/shoes')
    expect(categoryPathFromRoute('women/')).toBe('/women')
  })

  it('strips and adds locale prefixes', () => {
    expect(stripLocalePrefix('/de/c/women', locales)).toEqual({ locale: 'de', path: '/c/women' })
    expect(stripLocalePrefix('/c/women', locales)).toEqual({ locale: undefined, path: '/c/women' })
    expect(stripLocalePrefix('/de', locales)).toEqual({ locale: 'de', path: '/' })
    expect(withLocalePrefix('/', 'en')).toBe('/en')
    expect(withLocalePrefix('/c/women', 'en')).toBe('/en/c/women')
  })
})

describe('buildCanonicalUrl', () => {
  const origin = 'https://shop.example'

  it('drops filters and sorting', () => {
    const url = buildCanonicalUrl({
      origin,
      path: '/de/c/women/',
      query: { brand: 'a', sort: 'price-asc', utm_source: 'x' },
    })
    expect(url).toBe('https://shop.example/de/c/women')
  })

  it('keeps pagination above page 1 only', () => {
    expect(buildCanonicalUrl({ origin, path: '/de/c/women', query: { page: '1' } })).toBe(
      'https://shop.example/de/c/women',
    )
    expect(buildCanonicalUrl({ origin, path: '/de/c/women', query: { page: '3' } })).toBe(
      'https://shop.example/de/c/women?page=3',
    )
  })
})

describe('buildAlternateLinks', () => {
  it('lists each locale and an x-default', () => {
    expect(
      buildAlternateLinks({
        origin: 'https://shop.example',
        path: '/c/women',
        locales,
        defaultLocale: 'de',
      }),
    ).toEqual([
      { hreflang: 'de-DE', href: 'https://shop.example/de/c/women' },
      { hreflang: 'en-GB', href: 'https://shop.example/en/c/women' },
      { hreflang: 'x-default', href: 'https://shop.example/de/c/women' },
    ])
  })

  it('handles the home page', () => {
    const links = buildAlternateLinks({
      origin: 'https://shop.example',
      path: '/',
      locales,
      defaultLocale: 'de',
    })
    expect(links[0]?.href).toBe('https://shop.example/de')
  })
})
