import { ApiError, MAX_IMAGE_BYTES, isEventStep, newSecretKey, normalizePhone, sniffImageType, validateMeta, type BoardMeta, type EventStep } from '../shared/rules'
import type { Api, OptInInput } from './types'

interface MockDb {
  boards: Record<string, { meta: BoardMeta; imageBytes: number | null; phone: string | null; createdAt: string }>
  users: Record<string, { consentAt: string; consentVersion: string }>
  events: { sessionId: string; step: EventStep; at: string }[]
}
const KEY = 'mmv:mock:v1'
const empty = (): MockDb => ({ boards: {}, users: {}, events: [] })

function read(): MockDb {
  try {
    return { ...empty(), ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<MockDb>) }
  } catch {
    return empty()
  }
}
const write = (d: MockDb) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(d))
  } catch {
    /* storage unavailable: the mock then forgets, which is fine */
  }
}

/** Same rules as the real backend, kept in this browser. Lets the whole flow run and be tested before Cloudflare exists. */
export class MockApi implements Api {
  constructor(private consentVersion = 'v1') {}

  async logEvent(sessionId: string, step: EventStep) {
    if (!sessionId || !isEventStep(step)) return
    const d = read()
    d.events.push({ sessionId, step, at: new Date().toISOString() })
    write(d)
  }

  async saveBoard(meta: BoardMeta, image?: Blob) {
    const m = validateMeta(meta)
    let imageBytes: number | null = null
    if (image) {
      if (image.size > MAX_IMAGE_BYTES) throw new ApiError(413, 'Image is too large')
      const head = new Uint8Array(await image.slice(0, 12).arrayBuffer())
      if (!sniffImageType(head)) throw new ApiError(415, 'Unsupported image type')
      imageBytes = image.size
    }
    const secretKey = newSecretKey(crypto.getRandomValues(new Uint8Array(32)))
    const d = read()
    d.boards[secretKey] = { meta: m, imageBytes, phone: null, createdAt: new Date().toISOString() }
    write(d)
    return { secretKey }
  }

  async deleteBoard(secretKey: string) {
    const d = read()
    const b = d.boards[secretKey]
    if (!b) throw new ApiError(404, 'Board not found')
    delete d.boards[secretKey]
    if (b.phone && !Object.values(d.boards).some((o) => o.phone === b.phone)) delete d.users[b.phone]
    write(d)
  }

  async optIn(input: OptInInput) {
    if (input.consent !== true) throw new ApiError(400, 'Consent is required')
    const phone = normalizePhone(input.phone)
    if (!phone) throw new ApiError(400, 'Invalid phone number')
    const d = read()
    const b = d.boards[input.boardSecretKey]
    if (!b) throw new ApiError(404, 'Board not found')
    if (b.meta.mode !== 'goals') throw new ApiError(400, 'Opt-in needs a board with goals')
    const created = !d.users[phone]
    d.users[phone] = { consentAt: new Date().toISOString(), consentVersion: this.consentVersion }
    b.phone = phone
    write(d)
    return { created }
  }
}

/** Test helper: what the mock holds. */
export const readMockDb = read
export const clearMockDb = () => localStorage.removeItem(KEY)
