import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { gotoHydrated, selectFirstAvailableSize } from './helpers'

const PDP = '/en/p/maison-verre-heritage-basic-t-shirt-yellow-14'
const pages = [
  ['home', '/en'],
  ['home (de)', '/de'],
  ['plp', '/en/c/women'],
  ['plp filtered', '/en/c/women?brand=maison-verre&colour=navy'],
  ['pdp', PDP],
  ['basket', '/en/basket'],
  ['wishlist', '/en/wishlist'],
] as const

for (const [name, path] of pages) {
  test(`${name} has no axe violations (WCAG 2.1 A/AA)`, async ({ page }) => {
    await gotoHydrated(page, path)
    await page.waitForLoadState('networkidle')
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(
      violations.map(
        (v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(' | ')})`,
      ),
    ).toEqual([])
  })
}

test('basket flyout has no axe violations when open', async ({ page }) => {
  await gotoHydrated(page, PDP)
  await selectFirstAvailableSize(page)
  await page.getByRole('button', { name: 'Add to basket' }).click()
  await expect(page.getByRole('dialog', { name: 'Basket' })).toBeVisible()
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map((v) => v.id)).toEqual([])
})
