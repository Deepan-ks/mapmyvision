import { expect, test } from '@playwright/test'
import { addFixturePhotos, pngSize } from './helpers'
import fs from 'node:fs'

test.beforeEach(async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  ;(page as unknown as { errs: string[] }).errs = errors
  await page.goto('/')
})
test.afterEach(async ({ page }) => {
  expect((page as unknown as { errs: string[] }).errs).toEqual([])
})

test('goals path: fourth area blocked, empty goal blocks Next, full flow downloads A4', async ({ page }) => {
  await page.getByTestId('path-goals').click()
  for (const a of ['Career', 'Money', 'Health']) await page.getByTestId(`area-${a}`).click()
  await page.getByTestId('area-Family').click()
  await expect(page.getByRole('status')).toContainText('at most 3')
  await expect(page.getByTestId('area-Family')).toHaveAttribute('aria-pressed', 'false')
  await page.getByTestId('next').click()
  await expect(page.getByTestId('next')).toBeDisabled()
  for (const a of ['Career', 'Money', 'Health']) await page.getByTestId(`goal-${a}`).fill(`Goal for ${a}`)
  await page.getByTestId('next').click()
  await addFixturePhotos(page, 5)
  await expect(page.locator('img')).toHaveCount(5, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId('theme-editorial').click()
  await page.getByTestId('next').click()
  await page.getByTestId('size-a4').click()
  await expect(page.getByRole('status')).toContainText('low resolution')
  await page.getByTestId('next').click()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  expect(pngSize(fs.readFileSync(await dl.path()))).toEqual({ width: 2480, height: 3508 })
})

test('photos-only path skips goals and exports story size', async ({ page }) => {
  await page.getByTestId('path-photos').click()
  await expect(page.getByTestId('photo-input')).toBeVisible()
  await addFixturePhotos(page, 4)
  await expect(page.locator('img')).toHaveCount(4, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('size-story').click()
  await page.getByTestId('next').click()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  expect(pngSize(fs.readFileSync(await dl.path()))).toEqual({ width: 1080, height: 1920 })
})

test('refresh keeps progress; Start over clears it', async ({ page }) => {
  await page.getByTestId('path-goals').click()
  await page.getByTestId('area-Career').click()
  await page.getByTestId('next').click()
  await page.getByTestId('goal-Career').fill('Ship it')
  await page.getByTestId('next').click()
  await addFixturePhotos(page, 3)
  await expect(page.locator('img')).toHaveCount(3, { timeout: 30_000 })
  await page.waitForTimeout(500)
  await page.reload()
  await expect(page.locator('img')).toHaveCount(3, { timeout: 15_000 })
  await page.getByText('Start over').click()
  await expect(page.getByTestId('path-goals')).toBeVisible()
  await page.getByTestId('path-photos').click()
  await expect(page.locator('img')).toHaveCount(0)
})

test('browser Back goes to the previous step instead of leaving the wizard', async ({ page }) => {
  await page.getByTestId('path-photos').click()
  await expect(page.getByTestId('photo-input')).toBeVisible()
  await addFixturePhotos(page, 2)
  await expect(page.locator('img')).toHaveCount(2, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await expect(page.getByTestId('theme-bento')).toBeVisible()
  await page.goBack()
  await expect(page.getByTestId('photo-input')).toBeVisible()
  await page.goBack()
  await expect(page.getByTestId('path-goals')).toBeVisible()
})
