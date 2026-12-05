import { expect, type Page } from '@playwright/test'

declare global {
  interface Window {
    useNuxtApp?: () => { isHydrating: boolean }
  }
}

/** Navigates and waits until Vue has hydrated, so interactions are not lost to SSR-only markup. */
export async function gotoHydrated(page: Page, path: string) {
  await page.goto(path)
  await page.waitForFunction(() => window.useNuxtApp?.().isHydrating === false)
}

/** Picks the first size that is in stock by clicking its label (the radio itself is visually hidden). */
export async function selectFirstAvailableSize(page: Page) {
  // The PLP filters also have a "Size" group; wait until the PDP is the page that is showing.
  await page.getByRole('button', { name: 'Add to basket' }).waitFor()
  const label = page
    .getByRole('group', { name: 'Size' })
    .locator('label:has(input[type=radio]:not([disabled]))')
    .first()
  await label.click()
  await expect(label.locator('input')).toBeChecked()
}
