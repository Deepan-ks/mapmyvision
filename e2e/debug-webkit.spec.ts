import { test } from '@playwright/test'
import { addFixturePhotos } from './helpers'

test('DEBUG photo intake', async ({ page, browserName }) => {
  const logs: string[] = []
  page.on('console', (m) => logs.push(`[${m.type()}] ${m.text()}`))
  page.on('pageerror', (e) => logs.push(`[pageerror] ${e.message}`))
  await page.goto('/')
  await page.getByTestId('path-photos').click()
  const pre = await page.evaluate(() => ({ idb: typeof indexedDB, cib: typeof createImageBitmap, uuid: typeof crypto.randomUUID }))
  await addFixturePhotos(page, 2)
  await page.waitForTimeout(6000)
  const post = await page.evaluate(() => ({
    files: (document.querySelector('[data-testid=photo-input]') as HTMLInputElement).files?.length,
    imgs: document.querySelectorAll('img').length,
    text: document.body.innerText.slice(0, 400),
  }))
  console.log('DEBUG', browserName, JSON.stringify({ pre, post, logs }))
})
