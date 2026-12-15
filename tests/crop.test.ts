import { describe, expect, it } from 'vitest'
import { cropGeometry, DEFAULT_CROP, MAX_ZOOM, panCrop, zoomCrop } from '../src/themes/crop'

describe('crop geometry', () => {
  it('a centred landscape photo in a square tile covers it and overflows sideways', () => {
    const g = cropGeometry(100, 100, 400, 200)
    expect(g.h).toBeCloseTo(100)
    expect(g.w).toBeCloseTo(200)
    expect(g.left).toBeCloseTo(-50)
    expect(g.top).toBeCloseTo(0)
  })
  it('always covers the tile for any crop and zoom', () => {
    for (const x of [0, 0.3, 1]) for (const y of [0, 0.7, 1]) for (const zoom of [1, 1.7, MAX_ZOOM]) {
      const g = cropGeometry(120, 80, 300, 500, { x, y, zoom })
      expect(g.left).toBeLessThanOrEqual(0.0001)
      expect(g.top).toBeLessThanOrEqual(0.0001)
      expect(g.left + g.w).toBeGreaterThanOrEqual(120 - 0.0001)
      expect(g.top + g.h).toBeGreaterThanOrEqual(80 - 0.0001)
    }
  })
  it('dragging right reveals more of the left side; dragging is clamped to the photo', () => {
    const c = panCrop(DEFAULT_CROP, 10, 0, 100, 100, 400, 200)
    expect(c.x).toBeLessThan(0.5)
    expect(panCrop(DEFAULT_CROP, 10_000, 0, 100, 100, 400, 200).x).toBe(0)
    expect(panCrop(DEFAULT_CROP, -10_000, 0, 100, 100, 400, 200).x).toBe(1)
  })
  it('cannot pan on an axis where the photo exactly fits', () => {
    expect(panCrop(DEFAULT_CROP, 0, 50, 100, 100, 400, 200).y).toBe(0.5)
  })
  it('zoom is clamped and gives room to pan on both axes', () => {
    expect(zoomCrop(DEFAULT_CROP, 99).zoom).toBe(MAX_ZOOM)
    expect(zoomCrop(DEFAULT_CROP, 0.2).zoom).toBe(1)
    expect(panCrop(zoomCrop(DEFAULT_CROP, 2), 0, 20, 100, 100, 200, 200).y).toBeLessThan(0.5)
  })
})
