/** Localised labels for API data that only carries English names (categories, colours). */
export function useLabels() {
  const { t, te } = useI18n()
  const label = (group: string, key: string, fallback: string) =>
    te(`${group}.${key}`) ? t(`${group}.${key}`) : fallback
  return {
    categoryLabel: (slug: string, fallback: string) => label('categories', slug, fallback),
    colourLabel: (id: string, fallback: string) => label('colours', id, fallback),
  }
}
