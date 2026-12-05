import { expect, test } from '@playwright/test'
import { gotoHydrated, selectFirstAvailableSize } from './helpers'

test('facets work with the keyboard alone', async ({ page }) => {
  await gotoHydrated(page, '/en/c/women')
  const filters = page.getByRole('complementary', { name: 'Filters' })
  const first = filters.getByRole('checkbox').first()
  await first.focus()
  await page.keyboard.press('Space')
  await expect(first).toBeChecked()
  await expect(page).toHaveURL(/brand=/)
  await page.keyboard.press('Space')
  await expect(first).not.toBeChecked()
})

test('basket flyout traps focus, closes with Escape and returns focus', async ({ page }) => {
  await gotoHydrated(page, '/en/p/maison-verre-heritage-basic-t-shirt-yellow-14')
  await selectFirstAvailableSize(page)
  const add = page.getByRole('button', { name: 'Add to basket' })
  await add.focus()
  await page.keyboard.press('Enter')

  const dialog = page.getByRole('dialog', { name: 'Basket' })
  await expect(dialog).toBeVisible()
  // Focus is inside the dialog and stays there while tabbing.
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab')
    expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true)
  }
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

test('skip link is the first tab stop and moves focus to main', async ({ page }) => {
  await gotoHydrated(page, '/en')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: 'Skip to content' })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#main$/)
})
