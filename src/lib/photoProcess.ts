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

interface Loaded {
  source: CanvasImageSource
  width: number
  height: number
  close: () => void
}

/** Decode a file with EXIF orientation applied. Safari rejects imageOrientation 'from-image', so fall back to an <img>. */
export async function loadOriented(file: Blob): Promise<Loaded> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' })
    return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() }
  } catch {
    const url = URL.createObjectURL(file)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      return { source: img, width: img.naturalWidth, height: img.naturalHeight, close: () => URL.revokeObjectURL(url) }
    } catch (e) {
      URL.revokeObjectURL(url)
      throw e
    }
  }
}

/** Apply EXIF orientation, downscale to <= 2000px long side, re-encode JPEG 0.85. */
export async function processPhoto(file: File): Promise<ProcessedPhoto> {
  if (!file.type.startsWith('image/')) throw new Error('Not an image')
  const img = await loadOriented(file)
  try {
    const { width, height } = fitWithin(img.width, img.height)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas unavailable')
    ctx.drawImage(img.source, 0, 0, width, height)
    const blob = await new Promise<Blob>((res, rej) =>
      canvas.toBlob((b) => (b ? res(b) : rej(new Error('Encode failed'))), 'image/jpeg', 0.85),
    )
    canvas.width = canvas.height = 0
    return { blob, width, height, origWidth: img.width, origHeight: img.height }
  } finally {
    img.close()
  }
}
