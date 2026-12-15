export interface Crop {
  /** 0 = show the left edge of the photo, 1 = the right edge. */
  x: number
  /** 0 = top edge, 1 = bottom edge. */
  y: number
  /** 1 = fill the tile exactly (cover); larger zooms in. */
  zoom: number
}

export const DEFAULT_CROP: Crop = { x: 0.5, y: 0.5, zoom: 1 }
export const MIN_ZOOM = 1
export const MAX_ZOOM = 3

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n))

/** Size and offset of the photo inside its tile, in board pixels. The photo always covers the tile. */
export function cropGeometry(tileW: number, tileH: number, imgW: number, imgH: number, crop: Crop = DEFAULT_CROP) {
  const zoom = clamp(crop.zoom, MIN_ZOOM, MAX_ZOOM)
  const cover = Math.max(tileW / imgW, tileH / imgH)
  const w = imgW * cover * zoom
  const h = imgH * cover * zoom
  return { w, h, left: -(w - tileW) * clamp(crop.x, 0, 1), top: -(h - tileH) * clamp(crop.y, 0, 1) }
}

/** Dragging the photo by (dx, dy) board pixels moves it with the finger. */
export function panCrop(crop: Crop, dx: number, dy: number, tileW: number, tileH: number, imgW: number, imgH: number): Crop {
  const g = cropGeometry(tileW, tileH, imgW, imgH, crop)
  const roomX = g.w - tileW
  const roomY = g.h - tileH
  return {
    ...crop,
    x: roomX > 0.5 ? clamp(crop.x - dx / roomX, 0, 1) : crop.x,
    y: roomY > 0.5 ? clamp(crop.y - dy / roomY, 0, 1) : crop.y,
  }
}

/** Zoom while keeping the same point of the photo centred in the tile as far as possible. */
export const zoomCrop = (crop: Crop, zoom: number): Crop => ({ ...crop, zoom: clamp(zoom, MIN_ZOOM, MAX_ZOOM) })
