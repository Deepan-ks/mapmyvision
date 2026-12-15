export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Split `area` into n tiles (guillotine, split along the longer side). Never overlaps, never leaves area. */
export function gridLayout(n: number, area: Rect, gap: number): Rect[] {
  if (n <= 0) return []
  if (n === 1) return [{ ...area }]
  const a = Math.ceil(n / 2)
  const b = n - a
  const horizontal = area.w >= area.h
  if (horizontal) {
    const w1 = Math.floor(((area.w - gap) * a) / n)
    const left = { x: area.x, y: area.y, w: w1, h: area.h }
    const right = { x: area.x + w1 + gap, y: area.y, w: area.w - w1 - gap, h: area.h }
    return [...gridLayout(a, left, gap), ...gridLayout(b, right, gap)]
  }
  const h1 = Math.floor(((area.h - gap) * a) / n)
  const top = { x: area.x, y: area.y, w: area.w, h: h1 }
  const bottom = { x: area.x, y: area.y + h1 + gap, w: area.w, h: area.h - h1 - gap }
  return [...gridLayout(a, top, gap), ...gridLayout(b, bottom, gap)]
}

export const BOARD_YEAR = 2027

/** Deterministic small tilts so a "hand-placed" board looks the same every render (preview and export). */
const TILTS = [-4, 3, -2, 5, -5, 2, -3, 4, -1, 3.5, -4.5, 1.5, -2.5, 4.5, -3.5]
export const tiltFor = (i: number, max = 5) => (TILTS[i % TILTS.length] / 5) * max

export const inset = (r: Rect, by: number): Rect => ({ x: r.x + by, y: r.y + by, w: Math.max(1, r.w - 2 * by), h: Math.max(1, r.h - 2 * by) })

/** The largest rectangle of aspect w/h that fits inside `r`, centred. */
export function fitAspect(r: Rect, ratio: number): Rect {
  let w = r.w
  let h = w / ratio
  if (h > r.h) {
    h = r.h
    w = h * ratio
  }
  return { x: r.x + (r.w - w) / 2, y: r.y + (r.h - h) / 2, w, h }
}

/**
 * n equal tiles of aspect `ratio` (w/h), as large as fit in `area`; the last row is centred.
 * Picks the column count that gives the biggest tiles.
 */
export function uniformGrid(n: number, area: Rect, gap: number, ratio: number): Rect[] {
  if (n <= 0) return []
  let best: { cols: number; w: number; h: number } | null = null
  for (let cols = 1; cols <= Math.min(n, 5); cols++) {
    const rows = Math.ceil(n / cols)
    const maxW = (area.w - gap * (cols - 1)) / cols
    const maxH = (area.h - gap * (rows - 1)) / rows
    const w = Math.min(maxW, maxH * ratio)
    if (w > 0 && (!best || w > best.w)) best = { cols, w, h: w / ratio }
  }
  const { cols, w, h } = best ?? { cols: 1, w: Math.max(1, area.w), h: Math.max(1, area.w / ratio) }
  const rows = Math.ceil(n / cols)
  const totalH = rows * h + (rows - 1) * gap
  const y0 = area.y + Math.max(0, (area.h - totalH) / 2)
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cols)
    const inRow = r === rows - 1 ? n - cols * (rows - 1) : cols
    const rowW = inRow * w + (inRow - 1) * gap
    const x0 = area.x + (area.w - rowW) / 2
    return { x: x0 + (i % cols) * (w + gap), y: y0 + r * (h + gap), w, h }
  })
}
