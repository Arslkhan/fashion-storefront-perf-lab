export interface FormatPriceOptions {
  locale: string
  currency?: string
}

/** Formats an amount in minor units (cents), e.g. `3999` → `39,99 €` in `de-DE`. */
export function formatPrice(
  cents: number,
  { locale, currency = 'EUR' }: FormatPriceOptions,
): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100)
}

/** `-20 %` style badge text; locale decides spacing and the percent sign. */
export function formatDiscount(percent: number, locale: string): string {
  return new Intl.NumberFormat(locale, { style: 'percent', signDisplay: 'exceptZero' }).format(
    -percent / 100,
  )
}
