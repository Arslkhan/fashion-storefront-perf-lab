import { expect, test } from '@playwright/test'
import { gotoHydrated } from './helpers'

test('mobile filter drawer opens, filters, and returns focus on Escape', async ({ page }) => {
  await gotoHydrated(page, '/en/c/women')
  const trigger = page.getByRole('button', { name: /^Filters/ })
  await trigger.tap()

  const drawer = page.getByRole('dialog', { name: 'Filters' })
  await expect(drawer).toBeVisible()
  await drawer.getByRole('checkbox').first().tap()
  await expect(page).toHaveURL(/brand=/)
  await expect(drawer.getByRole('button', { name: /^Show \d+ results$/ })).toBeVisible()

  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  await expect(trigger).toBeFocused()
})

test('no horizontal overflow on the PLP', async ({ page }) => {
  await gotoHydrated(page, '/en/c/women')
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
})
