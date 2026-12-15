/**
 * Backend rules shared by the in-browser mock and (later) the Worker.
 * Pure TypeScript: no DOM, no browser or Cloudflare APIs, so the Worker can import this file unchanged.
 */

export const EVENT_STEPS = [
  'landing', 'path_chosen', 'goals_done', 'photos_added', 'template_chosen',
  'size_chosen', 'downloaded', 'optin_shown', 'optin_done', 'board_saved',
] as const
export type EventStep = (typeof EVENT_STEPS)[number]
export const isEventStep = (s: unknown): s is EventStep => typeof s === 'string' && (EVENT_STEPS as readonly string[]).includes(s)

export const MAX_IMAGE_BYTES = 1_048_576
export const MAX_GOALS = 3
export const MAX_GOAL_LEN = 140
export const MODES = ['goals', 'photos_only'] as const
export type Mode = (typeof MODES)[number]

export interface BoardMeta {
  template: string
  size: 'story' | 'square' | 'a4'
  mode: Mode
  goals: { area: string; text: string }[]
}

export class ApiError extends Error {
  constructor(public status: 400 | 404 | 413 | 415 | 429 | 500, message: string) {
    super(message)
    this.name = 'ApiError'
  }
}

/** Detect jpeg, png or webp by magic bytes (never trust the declared type). */
export function sniffImageType(b: Uint8Array): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg'
  if (b.length >= 8 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return 'image/png'
  if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return 'image/webp'
  return null
}

export function validateMeta(m: unknown): BoardMeta {
  const x = m as Partial<BoardMeta> | null
  if (!x || typeof x !== 'object') throw new ApiError(400, 'Invalid board')
  if (typeof x.template !== 'string' || !x.template) throw new ApiError(400, 'Invalid template')
  if (x.size !== 'story' && x.size !== 'square' && x.size !== 'a4') throw new ApiError(400, 'Invalid size')
  if (!MODES.includes(x.mode as Mode)) throw new ApiError(400, 'Invalid mode')
  const goals = Array.isArray(x.goals) ? x.goals : []
  if (goals.length > MAX_GOALS) throw new ApiError(400, 'At most 3 goals')
  if (x.mode === 'photos_only' && goals.length) throw new ApiError(400, 'Photos-only boards have no goals')
  for (const g of goals) {
    if (!g || typeof g.area !== 'string' || typeof g.text !== 'string') throw new ApiError(400, 'Invalid goal')
    const t = g.text.trim()
    if (t.length < 1 || t.length > MAX_GOAL_LEN) throw new ApiError(400, 'Goal must be 1 to 140 characters')
  }
  return { template: x.template, size: x.size, mode: x.mode as Mode, goals: goals.map((g) => ({ area: g.area, text: g.text.trim() })) }
}

/** Phone numbers are stored as E.164. Default country is India (+91). Returns null if invalid. */
export function normalizePhone(input: string, defaultCode = '+91'): string | null {
  let s = input.trim().replace(/[\s\-().]/g, '')
  if (!s) return null
  if (s.startsWith('00')) s = '+' + s.slice(2)
  if (!s.startsWith('+')) {
    if (defaultCode === '+91') {
      if (s.length === 11 && s.startsWith('0')) s = s.slice(1)
      if (s.length === 12 && s.startsWith('91')) s = s.slice(2)
    }
    s = defaultCode + s
  }
  if (!/^\+[1-9]\d{7,14}$/.test(s)) return null
  if (s.startsWith('+91') && !/^\+91[6-9]\d{9}$/.test(s)) return null
  return s
}

/** 32 random bytes as base64url: 43 characters. The only access control for a saved board. */
export function newSecretKey(bytes: Uint8Array): string {
  let bin = ''
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
