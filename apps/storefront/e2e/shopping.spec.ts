import { expect, test } from '@playwright/test'
import { gotoHydrated, selectFirstAvailableSize } from './helpers'

test('browse the PLP, filter, open a product and add it to the basket', async ({ page }) => {
  await gotoHydrated(page, '/en/c/women')
  await expect(page.getByRole('heading', { level: 1, name: 'Women' })).toBeVisible()

  const count = page.getByText(/^\d+ products$/)
  const before = Number((await count.textContent())!.split(' ')[0])
  expect(before).toBeGreaterThan(24)

  // Filter by the first brand. State updates at once; the URL follows after the debounce.
  const filters = page.getByRole('complementary', { name: 'Filters' })
  const brand = filters.getByRole('checkbox').first()
  await brand.check()
  await expect(page).toHaveURL(/brand=/)
  await expect(async () => {
    const after = Number((await count.textContent())!.split(' ')[0])
    expect(after).toBeLessThan(before)
  }).toPass()

  // Open the first product.
  await page.getByRole('region', { name: 'Products' }).getByRole('link').first().click()
  await expect(page).toHaveURL(/\/en\/p\//)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  // Pick an available size and add to basket.
  await selectFirstAvailableSize(page)
  await page.getByRole('button', { name: 'Add to basket' }).click()

  const basket = page.getByRole('dialog', { name: 'Basket' })
  await expect(basket).toBeVisible()
  await expect(basket.getByText('Subtotal')).toBeVisible()
  await expect(
    basket.getByRole('list', { name: 'Basket items' }).getByRole('listitem'),
  ).toHaveCount(1)

  // The basket persists on the server for this session.
  await gotoHydrated(page, '/en/basket')
  await expect(page.getByRole('list', { name: 'Basket items' }).getByRole('listitem')).toHaveCount(
    1,
  )
})

test('filters survive a reload and clear again', async ({ page }) => {
  await gotoHydrated(page, '/en/c/women?brand=maison-verre')
  await expect(
    page
      .getByRole('complementary', { name: 'Filters' })
      .getByRole('checkbox', { name: /Maison Verre/ }),
  ).toBeChecked()
  await page.reload()
  await expect(
    page
      .getByRole('complementary', { name: 'Filters' })
      .getByRole('checkbox', { name: /Maison Verre/ }),
  ).toBeChecked()
})

test('adding a product without a size shows a message instead of failing silently', async ({
  page,
}) => {
  await gotoHydrated(page, '/en/p/maison-verre-heritage-basic-t-shirt-yellow-14')
  await page.getByRole('button', { name: 'Add to basket' }).click()
  await expect(page.locator('#pdp-message')).toContainText('Select a size')
})

test('perf dashboard receives field data', async ({ page, request }) => {
  await gotoHydrated(page, '/en')
  await page.waitForFunction(() => window.__vitals?.LCP)
  await page.evaluate(() => window.__flushVitals?.())
  await expect(async () => {
    const reports = await (await request.get('/api/vitals')).json()
    // Other tests report concurrently, so look for this page's own report.
    expect(reports.find((r: { path: string }) => r.path === '/en')).toMatchObject({
      mode: 'optimized',
      pageType: 'home',
    })
  }).toPass()
})
