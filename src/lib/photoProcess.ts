export const MAX_LONG_SIDE = 2000
export const SMALL_LONG_SIDE = 1200
export const MAX_PHOTOS = 15

export function fitWithin(w: number, h: number, max = MAX_LONG_SIDE) {
  const long = Math.max(w, h)
  if (long <= max) return { width: w, height: h }
  const s = max / long
  return { width: Math.round(w * s), height: Math.round(h * s) }
}

export const isTooSmall = (w: number, h: number) => Math.max(w, h) < SMALL_LONG_SIDE

export interface ProcessedPhoto {
  blob: Blob
  width: number
  height: number
  origWidth: number
  origHeight: number
}

/** Apply EXIF orientation, downscale to <= 2000px long side, re-encode JPEG 0.85. */
export async function processPhoto(file: File): Promise<ProcessedPhoto> {
  if (!file.type.startsWith('image/')) throw new Error('Not an image')
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const { width, height } = fitWithin(bmp.width, bmp.height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas unavailable')
  ctx.drawImage(bmp, 0, 0, width, height)
  const origWidth = bmp.width
  const origHeight = bmp.height
  bmp.close()
  const blob = await new Promise<Blob>((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('Encode failed'))), 'image/jpeg', 0.85),
  )
  canvas.width = canvas.height = 0
  return { blob, width, height, origWidth, origHeight }
}
