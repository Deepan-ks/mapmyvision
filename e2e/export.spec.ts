import { expect, test } from '@playwright/test'
import { pngSize } from './helpers'

const SIZES = { story: [1080, 1920], square: [1080, 1080], a4: [2480, 3508] } as const

for (const [key, [w, h]] of Object.entries(SIZES)) {
  test(`spike exports ${key} at exactly ${w}x${h}`, async ({ page }) => {
    await page.goto('/spike')
    await expect(page.getByTestId('status')).toHaveText('Ready', { timeout: 30_000 })
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId(`export-${key}`).click()])
    const path = await dl.path()
    const fs = await import('node:fs')
    const buf = fs.readFileSync(path)
    expect(pngSize(buf)).toEqual({ width: w, height: h })
    expect(buf.length).toBeGreaterThan(20_000) // a blank canvas compresses to almost nothing
  })
}

test('assets load on a nested route with a trailing slash (static host / Worker assets)', async ({ page }) => {
  const failed: string[] = []
  page.on('requestfailed', (r) => failed.push(r.url()))
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.status()} ${r.url()}`))
  await page.goto('/spike/')
  await expect(page.getByTestId('status')).toHaveText('Ready', { timeout: 30_000 })
  expect(failed).toEqual([])
})
