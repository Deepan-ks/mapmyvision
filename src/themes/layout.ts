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
