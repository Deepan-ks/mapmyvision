import { describe, expect, it } from 'vitest'
import { gridLayout, type Rect } from '../src/themes/layout'
import { SIZE_KEYS, BOARD_SIZES } from '../src/lib/sizes'
import { fitWithin, isTooSmall } from '../src/lib/photoProcess'

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

describe('gridLayout', () => {
  for (const k of SIZE_KEYS) {
    it(`tiles stay inside and never overlap for 1..15 photos (${k})`, () => {
      const { width: W, height: H } = BOARD_SIZES[k]
      const area = { x: 50, y: 300, w: W - 100, h: H - 350 }
      for (let n = 1; n <= 15; n++) {
        const r = gridLayout(n, area, 20)
        expect(r).toHaveLength(n)
        for (const t of r) {
          expect(t.w).toBeGreaterThan(0)
          expect(t.h).toBeGreaterThan(0)
          expect(t.x).toBeGreaterThanOrEqual(area.x)
          expect(t.y).toBeGreaterThanOrEqual(area.y)
          expect(t.x + t.w).toBeLessThanOrEqual(area.x + area.w)
          expect(t.y + t.h).toBeLessThanOrEqual(area.y + area.h)
        }
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) expect(overlap(r[i], r[j])).toBe(false)
      }
    })
  }
})

describe('photo resize maths', () => {
  it('downscales to a 2000px long side', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 2000, height: 1500 })
    expect(fitWithin(3024, 4032)).toEqual({ width: 1500, height: 2000 })
  })
  it('keeps small photos', () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 })
  })
  it('flags photos under 1200px as too small', () => {
    expect(isTooSmall(1199, 800)).toBe(true)
    expect(isTooSmall(1200, 800)).toBe(false)
  })
})
