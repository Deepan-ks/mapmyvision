import { fitWithin, loadOriented } from './photoProcess'

export const STORED_MAX_SIDE = 1920
export const STORED_TARGET_BYTES = 400 * 1024

/** Re-encode a finished board for saving online: long side <= 1920 px, JPEG, quality lowered from 0.85 until under ~400 KB. */
export async function makeStoredCopy(png: Blob): Promise<Blob> {
  const img = await loadOriented(png)
  try {
    let scale = 1
    let blob: Blob | null = null
    for (let round = 0; round < 4; round++) {
      const { width, height } = fitWithin(Math.round(img.width * scale), Math.round(img.height * scale), STORED_MAX_SIDE)
      const c = document.createElement('canvas')
      c.width = width
      c.height = height
      const g = c.getContext('2d')
      if (!g) throw new Error('Canvas unavailable')
      g.fillStyle = '#fff'
      g.fillRect(0, 0, width, height)
      g.drawImage(img.source, 0, 0, width, height)
      for (let q = 0.85; q >= 0.4; q -= 0.1) {
        blob = await new Promise<Blob | null>((res) => c.toBlob(res, 'image/jpeg', q))
        if (blob && blob.size <= STORED_TARGET_BYTES) return blob
      }
      c.width = c.height = 0
      scale *= 0.8 // still too big at the lowest quality: shrink and try again
    }
    if (!blob) throw new Error('Encode failed')
    return blob
  } finally {
    img.close()
  }
}
