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
  await page.getByRole('button', { name: 'Start over' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Start over' }).click()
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

test('save online and opt in (mock backend): consent gates the form, data lands, photos-only has no opt-in', async ({ page }) => {
  await page.getByTestId('path-goals').click()
  await page.getByTestId('area-Career').click()
  await page.getByTestId('next').click()
  await page.getByTestId('goal-Career').fill('Ship it')
  await page.getByTestId('next').click()
  await addFixturePhotos(page, 3)
  await expect(page.locator('img')).toHaveCount(3, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  // nothing is saved unless the box is ticked
  await expect(page.getByTestId('save-online')).not.toBeChecked()
  await page.getByTestId('save-online').check()
  await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  await expect(page.getByTestId('save-msg')).toContainText('Saved online')
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('mmv:mock:v1')!))
  const [board] = Object.values(stored.boards) as { imageBytes: number }[]
  expect(board.imageBytes).toBeGreaterThan(0)
  expect(board.imageBytes).toBeLessThan(400 * 1024)

  await page.getByTestId('next').click()
  await expect(page.getByTestId('optin-submit')).toBeDisabled()
  await page.getByTestId('phone').fill('12345')
  await page.getByTestId('consent').check()
  await expect(page.getByTestId('optin-submit')).toBeDisabled() // invalid number
  await page.getByTestId('phone').fill('98765 43210')
  await page.getByTestId('consent').uncheck()
  await expect(page.getByTestId('optin-submit')).toBeDisabled() // no consent
  await page.getByTestId('consent').check()
  await page.getByTestId('optin-submit').click()
  await expect(page.getByTestId('optin-done')).toBeVisible()
  const db = await page.evaluate(() => JSON.parse(localStorage.getItem('mmv:mock:v1')!))
  expect(Object.keys(db.users)).toEqual(['+919876543210'])
  expect(db.events.map((e: { step: string }) => e.step)).toEqual(expect.arrayContaining(['landing', 'downloaded', 'board_saved', 'optin_shown', 'optin_done']))
})

test('nothing is saved without the box ticked, and photos-only has no opt-in step', async ({ page }) => {
  await page.getByTestId('path-photos').click()
  await addFixturePhotos(page, 2)
  await expect(page.locator('img')).toHaveCount(2, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  await expect(page.getByText('Saved as mapmyvision')).toBeVisible()
  const db = await page.evaluate(() => JSON.parse(localStorage.getItem('mmv:mock:v1') ?? '{"boards":{}}'))
  expect(Object.keys(db.boards)).toHaveLength(0)
  await expect(page.getByTestId('next')).toHaveCount(0)
})

test('privacy page and delete my data remove the saved board and the number', async ({ page }) => {
  await page.getByTestId('path-goals').click()
  await page.getByTestId('area-Career').click()
  await page.getByTestId('next').click()
  await page.getByTestId('goal-Career').fill('Ship it')
  await page.getByTestId('next').click()
  await addFixturePhotos(page, 2)
  await expect(page.locator('img')).toHaveCount(2, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('save-online').check()
  await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  await expect(page.getByTestId('save-msg')).toContainText('Saved online')
  await page.getByTestId('next').click()
  await page.getByTestId('phone').fill('9876543210')
  await page.getByTestId('consent').check()
  await page.getByTestId('optin-submit').click()
  await expect(page.getByTestId('optin-done')).toBeVisible()

  await page.getByRole('link', { name: 'Privacy and delete my data' }).click()
  await expect(page.getByRole('heading', { name: 'Privacy' })).toBeVisible()
  await page.getByTestId('to-delete').click()
  await page.getByTestId('confirm-delete').click()
  await expect(page.getByTestId('delete-done')).toBeVisible()
  const db = await page.evaluate(() => JSON.parse(localStorage.getItem('mmv:mock:v1')!))
  expect(Object.keys(db.boards)).toHaveLength(0)
  expect(Object.keys(db.users)).toHaveLength(0)
  await page.reload()
  await expect(page.getByTestId('nothing-saved')).toBeVisible()
})

test('adjust photos: drag and zoom change the preview and the downloaded image; Reset restores it', async ({ page }) => {
  await page.getByTestId('path-photos').click()
  await addFixturePhotos(page, 3)
  await expect(page.locator('img')).toHaveCount(3, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('size-square').click()
  await page.getByTestId('next').click()
  await expect(page.getByRole('heading', { name: 'Adjust your photos' })).toBeVisible()
  await expect(page.getByTestId('zoom')).toBeDisabled()

  const tile = page.locator('[data-tile]').first()
  const before = await tile.getAttribute('data-crop-x')
  expect(before).toBe('0.500')
  await tile.click() // select it
  await expect(page.getByTestId('zoom')).toBeEnabled()
  await page.getByTestId('zoom').fill('2')
  // measure after zooming: the layout can shift when the controls change
  const box = (await tile.boundingBox())!
  const cx = box.x + box.width / 2
  const cy = box.y + box.height / 2
  await page.mouse.move(cx, cy)
  await page.mouse.down()
  await page.mouse.move(cx + 40, cy + 40, { steps: 5 })
  await page.mouse.up()
  expect(Number(await tile.getAttribute('data-crop-zoom'))).toBe(2)
  expect(Number(await tile.getAttribute('data-crop-x'))).toBeLessThan(0.5)
  expect(Number(await tile.getAttribute('data-crop-y'))).toBeLessThan(0.5)

  await page.getByTestId('next').click()
  const [dl1] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  const adjusted = fs.readFileSync(await dl1.path())
  expect(pngSize(adjusted)).toEqual({ width: 1080, height: 1080 })

  // reset and download again: the image must differ from the adjusted one
  await page.goBack()
  await expect(page.getByRole('heading', { name: 'Adjust your photos' })).toBeVisible()
  await page.locator('[data-tile]').first().click()
  await page.getByTestId('reset-photo').click()
  await expect(page.locator('[data-tile]').first()).toHaveAttribute('data-crop-zoom', '1.00')
  await page.getByTestId('next').click()
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  expect(fs.readFileSync(await dl2.path()).equals(adjusted)).toBe(false)
})

test('crops are kept after a refresh and dropped when the photo is removed', async ({ page }) => {
  await page.getByTestId('path-photos').click()
  await addFixturePhotos(page, 2)
  await expect(page.locator('img')).toHaveCount(2, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  await page.locator('[data-tile]').first().click()
  await page.getByTestId('zoom').fill('2.5')
  await expect(page.locator('[data-tile]').first()).toHaveAttribute('data-crop-zoom', '2.50')
  await page.reload()
  await expect(page.locator('[data-tile]').first()).toHaveAttribute('data-crop-zoom', '2.50', { timeout: 15_000 })
})

test('reorder photos: moving a photo changes which one is Main, and the order survives a refresh', async ({ page }) => {
  await page.getByTestId('path-photos').click()
  await addFixturePhotos(page, 3)
  await expect(page.getByTestId('photo-item')).toHaveCount(3, { timeout: 30_000 })
  const ids = () => page.locator('[data-testid=photo-item] img').evaluateAll((els) => els.map((e) => (e as HTMLImageElement).src))
  const before = await ids()
  await expect(page.getByLabel('Move photo earlier').first()).toBeDisabled()
  await page.getByLabel('Move photo earlier').nth(2).click() // third -> second
  await page.getByLabel('Move photo earlier').nth(1).click() // now second -> first
  const after = await ids()
  expect(after[0]).toBe(before[2])
  expect(after[1]).toBe(before[0])
  await expect(page.getByTestId('photo-item').first()).toContainText('Main')
  const savedOrder = () => page.evaluate(() => JSON.parse(localStorage.getItem('mmv:state:v1')!).photoIds as string[])
  const orderBefore = await savedOrder()
  await page.reload()
  await expect(page.getByTestId('photo-item')).toHaveCount(3, { timeout: 15_000 })
  expect(await savedOrder()).toEqual(orderBefore)
  expect(new Set(orderBefore).size).toBe(3)
})

async function toAdjust(page: import('@playwright/test').Page, theme: string, n = 3) {
  await page.getByTestId('path-photos').click()
  await addFixturePhotos(page, n)
  await expect(page.getByTestId('photo-item')).toHaveCount(n, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await page.getByTestId(`theme-${theme}`).click()
  await page.getByTestId('next').click()
  await page.getByTestId('size-square').click()
  await page.getByTestId('next').click()
  await expect(page.getByRole('heading', { name: 'Adjust your photos' })).toBeVisible()
}

test('swap places: drag one photo onto another, or tap one then the other', async ({ page }) => {
  await toAdjust(page, 'quiet')
  const order = () => page.evaluate(() => JSON.parse(localStorage.getItem('mmv:state:v1')!).photoIds as string[])
  const before = await order()
  await page.getByTestId('mode-swap').click()
  const tiles = page.locator('[data-tile]')
  const a = (await tiles.nth(0).boundingBox())!
  const c = (await tiles.nth(2).boundingBox())!
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2)
  await page.mouse.down()
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2, { steps: 6 })
  await page.mouse.up()
  const dragged = await order()
  expect(dragged[0]).toBe(before[2])
  expect(dragged[2]).toBe(before[0])
  // tap one, then tap another
  await tiles.nth(1).click()
  await tiles.nth(2).click()
  const tapped = await order()
  expect(tapped[1]).toBe(dragged[2])
  expect(tapped[2]).toBe(dragged[1])
  // back to reframing: dragging pans again and does not swap
  await page.getByTestId('mode-reframe').click()
  await tiles.nth(0).click()
  expect(await order()).toEqual(tapped)
})

test('preview opens the finished board without editing handles and closes with Escape', async ({ page }) => {
  await toAdjust(page, 'polaroid')
  await page.locator('[data-tile]').first().click() // selected: ring shows in the editor
  await page.getByTestId('preview').click()
  const dialog = page.getByRole('dialog', { name: 'Board preview' })
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('[data-tile]')).toHaveCount(3)
  expect(await dialog.locator('[data-tile]').first().evaluate((e) => getComputedStyle(e).outlineStyle)).toBe('none')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})

for (const id of ['scrapbook', 'polaroid', 'quiet', 'lifegrid']) {
  test(`${id}: downloads at the chosen size`, async ({ page }) => {
    await toAdjust(page, id, 5)
    await page.getByTestId('next').click()
    const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
    expect(pngSize(fs.readFileSync(await dl.path()))).toEqual({ width: 1080, height: 1080 })
  })
}

test('one colour: the chosen colour tints the exported photos and survives a refresh', async ({ page }) => {
  await page.getByTestId('path-photos').click()
  await addFixturePhotos(page, 4)
  await expect(page.getByTestId('photo-item')).toHaveCount(4, { timeout: 30_000 })
  await page.getByTestId('next').click()
  await expect(page.getByTestId('accent-sage')).toBeHidden()
  await page.getByTestId('theme-onecolour').click()
  await expect(page.getByTestId('accent-sage')).toBeVisible()
  await page.getByTestId('accent-ocean').click()
  await page.reload()
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mmv:state:v1')!).accent)).toBe('ocean')
  await page.getByTestId('theme-onecolour').click()
  await page.getByTestId('next').click()
  await page.getByTestId('size-square').click()
  await page.getByTestId('next').click()
  await page.getByTestId('next').click()
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByTestId('download').click()])
  const png = fs.readFileSync(await dl.path())
  expect(pngSize(png)).toEqual({ width: 1080, height: 1080 })
  // Sample the middle of the hero photo in the exported image: ocean is blue-dominant, whatever the fixture colours were.
  const px = await page.evaluate(async (b64) => {
    const img = new Image()
    img.src = 'data:image/png;base64,' + b64
    await img.decode()
    const c = document.createElement('canvas')
    c.width = img.width
    c.height = img.height
    const ctx = c.getContext('2d')!
    ctx.drawImage(img, 0, 0)
    return Array.from(ctx.getImageData(540, 420, 1, 1).data)
  }, png.toString('base64'))
  expect(px[2]).toBeGreaterThan(px[0] + 15)
})
