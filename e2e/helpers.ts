import type { Page } from '@playwright/test'

/** Attach n generated JPEGs (mixed sizes) to the photo input. */
export async function addFixturePhotos(page: Page, n: number) {
  await page.evaluate(async (count) => {
    const sizes: [number, number][] = [[4032, 3024], [900, 1600], [1600, 900], [800, 600], [1080, 1350]]
    const dt = new DataTransfer()
    for (let i = 0; i < count; i++) {
      const [w, h] = sizes[i % sizes.length]
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const g = c.getContext('2d')!
      const grad = g.createLinearGradient(0, 0, w, h)
      grad.addColorStop(0, `hsl(${i * 40},80%,50%)`)
      grad.addColorStop(0.5, `hsl(${i * 40 + 120},80%,40%)`)
      grad.addColorStop(1, `hsl(${i * 40 + 240},80%,60%)`)
      g.fillStyle = grad
      g.fillRect(0, 0, w, h)
      const blob: Blob = await new Promise((r) => c.toBlob((b) => r(b!), 'image/jpeg', 0.7))
      dt.items.add(new File([blob], `p${i}.jpg`, { type: 'image/jpeg' }))
    }
    const input = document.querySelector('[data-testid=photo-input]') as HTMLInputElement
    input.files = dt.files
    input.dispatchEvent(new Event('change', { bubbles: true }))
  }, n)
}

export function pngSize(buf: Buffer) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}
