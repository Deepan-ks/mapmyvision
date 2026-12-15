import { describe, expect, it } from 'vitest'
import { moveItem } from '../src/lib/order'

describe('moveItem', () => {
  it('moves earlier and later', () => {
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b'])
    expect(moveItem(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c'])
  })
  it('clamps and ignores bad indexes without changing the input', () => {
    const a = ['a', 'b']
    expect(moveItem(a, 0, -5)).toBe(a)
    expect(moveItem(a, 5, 0)).toBe(a)
    expect(moveItem(a, 0, 99)).toEqual(['b', 'a'])
    expect(a).toEqual(['a', 'b'])
  })
})
