import { describe, expect, it } from 'vitest'
import { canProceed, initialState, reducer, STEP_ORDER, type WizardState } from '../src/wizard/state'

const run = (s: WizardState, ...a: Parameters<typeof reducer>[1][]) => a.reduce(reducer, s)

describe('wizard reducer', () => {
  it('goals path walks all steps in order', () => {
    let s = reducer(initialState, { type: 'choosePath', path: 'goals' })
    const seen = [s.step]
    for (let i = 0; i < 10 && s.step !== 'optin'; i++) {
      s = reducer(s, { type: 'next' })
      seen.push(s.step)
    }
    expect(seen).toEqual(STEP_ORDER.goals.slice(1))
  })
  it('photos-only never reaches the opt-in step', () => {
    expect(STEP_ORDER.photos_only).not.toContain('optin')
  })
  it('photos-only skips areas and goals and clears them', () => {
    const s = run({ ...initialState, areas: ['Career'], goals: { Career: 'x' } }, { type: 'choosePath', path: 'photos_only' })
    expect(s.step).toBe('photos')
    expect(s.areas).toEqual([])
    expect(s.goals).toEqual({})
  })
  it('blocks a fourth area', () => {
    const s = run(initialState, ...(['Career', 'Money', 'Health', 'Family'].map((area) => ({ type: 'toggleArea' as const, area }))))
    expect(s.areas).toEqual(['Career', 'Money', 'Health'])
  })
  it('empty goals block next; filled goals allow it', () => {
    let s = run(initialState, { type: 'choosePath', path: 'goals' }, { type: 'toggleArea', area: 'Career' }, { type: 'next' })
    expect(s.step).toBe('goals')
    expect(canProceed(s)).toBe(false)
    s = reducer(s, { type: 'setGoal', area: 'Career', text: 'Get promoted' })
    expect(canProceed(s)).toBe(true)
  })
  it('clamps goal text to 140 chars', () => {
    const s = run(initialState, { type: 'setGoal', area: 'Career', text: 'a'.repeat(200) })
    expect(s.goals.Career).toHaveLength(140)
  })
  it('back never goes before the first step', () => {
    expect(reducer(initialState, { type: 'back' }).step).toBe('welcome')
  })
  it('goto jumps within the path and falls back to welcome otherwise', () => {
    const s = reducer(initialState, { type: 'choosePath', path: 'photos_only' })
    expect(reducer(s, { type: 'goto', step: 'size' }).step).toBe('size')
    expect(reducer(s, { type: 'goto', step: 'areas' }).step).toBe('welcome')
  })
})
