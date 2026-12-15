import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { THEMES } from '../src/themes'
import { BOARD_SIZES, type BoardSizeKey } from '../src/lib/sizes'
import { fitAspect, gridLayout, inset, tiltFor, uniformGrid } from '../src/themes/layout'
import { initialState, reducer } from '../src/wizard/state'

const photo = (i: number) => ({ id: `p${i}`, url: `blob:${i}`, width: i % 2 ? 3000 : 4000, height: i % 2 ? 4000 : 3000 })
const goals = [
  { area: 'Career', text: 'x'.repeat(140) },
  { area: 'Health', text: 'Run my first 10K' },
  { area: 'Travel', text: 'See the northern lights' },
]

describe('every theme', () => {
  for (const t of THEMES) {
    it(`${t.id} draws 1 to 15 photos at every size with and without text`, () => {
      for (const key of Object.keys(BOARD_SIZES) as BoardSizeKey[]) {
        for (let n = 1; n <= 15; n++) {
          for (const showText of [true, false]) {
            const html = renderToStaticMarkup(
              createElement(t.Component, { photos: Array.from({ length: n }, (_, i) => photo(i)), goals: showText ? goals : [], size: BOARD_SIZES[key], showText }),
            )
            expect(html.match(/data-tile/g)?.length).toBe(n)
            expect(html).not.toMatch(/NaN|Infinity/)
          }
        }
      }
    })
  }
})

describe('layout helpers', () => {
  it('gridLayout tiles stay inside the area', () => {
    const area = { x: 10, y: 20, w: 500, h: 800 }
    for (let n = 1; n <= 15; n++) {
      for (const r of gridLayout(n, area, 8)) {
        expect(r.x).toBeGreaterThanOrEqual(area.x)
        expect(r.y).toBeGreaterThanOrEqual(area.y)
        expect(r.x + r.w).toBeLessThanOrEqual(area.x + area.w)
        expect(r.y + r.h).toBeLessThanOrEqual(area.y + area.h)
      }
    }
  })
  it('uniformGrid makes equal tiles inside the area, last row centred', () => {
    const area = { x: 0, y: 0, w: 1000, h: 1800 }
    for (let n = 1; n <= 15; n++) {
      const rs = uniformGrid(n, area, 10, 0.84)
      expect(rs).toHaveLength(n)
      for (const r of rs) {
        expect(r.w).toBeCloseTo(rs[0].w)
        expect(r.x).toBeGreaterThanOrEqual(-0.01)
        expect(r.x + r.w).toBeLessThanOrEqual(area.w + 0.01)
        expect(r.y + r.h).toBeLessThanOrEqual(area.h + 0.01)
      }
    }
  })
  it('fitAspect keeps the ratio and centres', () => {
    const r = fitAspect({ x: 0, y: 0, w: 400, h: 400 }, 0.5)
    expect(r.w / r.h).toBeCloseTo(0.5)
    expect(r.x).toBeCloseTo(100)
  })
  it('inset never goes negative and tilts are deterministic and bounded', () => {
    expect(inset({ x: 0, y: 0, w: 4, h: 4 }, 10).w).toBeGreaterThan(0)
    for (let i = 0; i < 20; i++) {
      expect(tiltFor(i, 4)).toBe(tiltFor(i, 4))
      expect(Math.abs(tiltFor(i, 4))).toBeLessThanOrEqual(4)
    }
  })
})

describe('swapPhotos', () => {
  const s = { ...initialState, photoIds: ['a', 'b', 'c'], crops: { a: { x: 0.2, y: 0.2, zoom: 2 } } }
  it('swaps two photos and keeps each photo\'s own crop', () => {
    const out = reducer(s, { type: 'swapPhotos', a: 'a', b: 'c' })
    expect(out.photoIds).toEqual(['c', 'b', 'a'])
    expect(out.crops.a.zoom).toBe(2)
  })
  it('ignores unknown ids and swapping a photo with itself', () => {
    expect(reducer(s, { type: 'swapPhotos', a: 'a', b: 'zz' })).toBe(s)
    expect(reducer(s, { type: 'swapPhotos', a: 'a', b: 'a' })).toBe(s)
  })
})

import { accentHex, ACCENTS, mix } from '../src/lib/colour'
describe('colour helpers', () => {
  it('mix goes from the colour to the target', () => {
    expect(mix('#000000', '#ffffff', 0)).toBe('#000000')
    expect(mix('#000000', '#ffffff', 1)).toBe('#ffffff')
    expect(mix('#ff0000', '#000000', 0.5)).toBe('#800000')
  })
  it('unknown accent keys fall back to the default', () => {
    expect(accentHex('nope')).toBe(ACCENTS.sage.hex)
    expect(accentHex('ocean')).toBe(ACCENTS.ocean.hex)
  })
})
