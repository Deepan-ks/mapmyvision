import { describe, expect, it } from 'vitest'
import { BOARD_SIZES, usePreviewScale } from '../src/lib/sizes'

describe('smoke', () => {
  it('has the three export sizes', () => {
    expect(BOARD_SIZES.story).toMatchObject({ width: 1080, height: 1920 })
    expect(BOARD_SIZES.square).toMatchObject({ width: 1080, height: 1080 })
    expect(BOARD_SIZES.a4).toMatchObject({ width: 2480, height: 3508 })
  })
  it('scales previews to the container', () => {
    expect(usePreviewScale('story', 540)).toBe(0.5)
    expect(usePreviewScale('story', 0)).toBe(0)
  })
})
