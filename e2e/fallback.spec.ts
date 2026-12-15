import { expect, test } from '@playwright/test'
import { addFixturePhotos } from './helpers'

// Safari rejects imageOrientation 'from-image'; emulate that in any browser to exercise the <img> fallback.
test('photo intake works when createImageBitmap rejects the orientation option', async ({ page }) => {
  await page.addInitScript(() => {
    const orig = window.createImageBitmap.bind(window)
    window.createImageBitmap = ((src: ImageBitmapSource, opts?: ImageBitmapOptions) => {
      if (opts && 'imageOrientation' in opts) return Promise.reject(new TypeError('unsupported'))
      return orig(src)
    }) as typeof window.createImageBitmap
  })
  await page.goto('/')
  await page.getByTestId('path-photos').click()
  await addFixturePhotos(page, 3)
  await expect(page.locator('img')).toHaveCount(3, { timeout: 30_000 })
  await expect(page.getByRole('alert')).toHaveCount(0)
})
