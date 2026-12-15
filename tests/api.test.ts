import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, EVENT_STEPS, MAX_IMAGE_BYTES, newSecretKey, normalizePhone, sniffImageType, validateMeta, type BoardMeta } from '../src/shared/rules'
import { MockApi, clearMockDb, readMockDb } from '../src/api/mock'
import { HttpApi } from '../src/api/http'

const meta: BoardMeta = { template: 'bento', size: 'story', mode: 'goals', goals: [{ area: 'Career', text: 'Ship it' }] }
const jpeg = (n = 100) => new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xe0, ...new Array(Math.max(0, n - 4)).fill(1)])], { type: 'image/jpeg' })

describe('rules', () => {
  it('normalises phone numbers to E.164 with +91 default', () => {
    expect(normalizePhone('98765 43210')).toBe('+919876543210')
    expect(normalizePhone('098765-43210')).toBe('+919876543210')
    expect(normalizePhone('+91 98765 43210')).toBe('+919876543210')
    expect(normalizePhone('919876543210')).toBe('+919876543210')
    expect(normalizePhone('+14155552671')).toBe('+14155552671')
  })
  it('rejects bad phone numbers', () => {
    for (const bad of ['', 'abc', '12345', '5876543210', '+91 12345 67890', '+0123456789']) expect(normalizePhone(bad)).toBeNull()
  })
  it('sniffs image types by magic bytes', () => {
    expect(sniffImageType(new Uint8Array([0xff, 0xd8, 0xff, 0]))).toBe('image/jpeg')
    expect(sniffImageType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0, 0, 0, 0]))).toBe('image/png')
    expect(sniffImageType(new TextEncoder().encode('RIFF0000WEBP'))).toBe('image/webp')
    expect(sniffImageType(new TextEncoder().encode('<html>not an image'))).toBeNull()
  })
  it('secret keys are 43 chars base64url', () => {
    const k = newSecretKey(crypto.getRandomValues(new Uint8Array(32)))
    expect(k).toHaveLength(43)
    expect(k).toMatch(/^[A-Za-z0-9_-]+$/)
  })
  it('validates board meta', () => {
    expect(validateMeta(meta).goals).toHaveLength(1)
    expect(() => validateMeta({ ...meta, size: 'huge' })).toThrow(ApiError)
    expect(() => validateMeta({ ...meta, goals: new Array(4).fill({ area: 'a', text: 'b' }) })).toThrow(ApiError)
    expect(() => validateMeta({ ...meta, goals: [{ area: 'a', text: 'x'.repeat(141) }] })).toThrow(ApiError)
    expect(() => validateMeta({ ...meta, mode: 'photos_only' })).toThrow(ApiError)
  })
  it('lists exactly the brief event steps', () => {
    expect([...EVENT_STEPS]).toEqual(['landing', 'path_chosen', 'goals_done', 'photos_added', 'template_chosen', 'size_chosen', 'downloaded', 'optin_shown', 'optin_done', 'board_saved'])
  })
})

describe('MockApi (same rules as the backend)', () => {
  beforeEach(() => clearMockDb())
  const api = new MockApi()
  const status = async (p: Promise<unknown>) => p.then(() => 200, (e: ApiError) => e.status)

  it('saves a board and returns a 43-char key', async () => {
    const { secretKey } = await api.saveBoard(meta, jpeg())
    expect(secretKey).toHaveLength(43)
    expect(readMockDb().boards[secretKey].imageBytes).toBe(100)
  })
  it('rejects an oversized image (413) and a wrong type (415)', async () => {
    expect(await status(api.saveBoard(meta, jpeg(MAX_IMAGE_BYTES + 1)))).toBe(413)
    expect(await status(api.saveBoard(meta, new Blob(['<html>'], { type: 'image/jpeg' })))).toBe(415)
  })
  it('opt-in: no consent -> 400, bad phone -> 400, unknown board -> 404', async () => {
    const { secretKey } = await api.saveBoard(meta)
    expect(await status(api.optIn({ boardSecretKey: secretKey, phone: '9876543210', consent: false as unknown as true }))).toBe(400)
    expect(await status(api.optIn({ boardSecretKey: secretKey, phone: '123', consent: true }))).toBe(400)
    expect(await status(api.optIn({ boardSecretKey: 'nope', phone: '9876543210', consent: true }))).toBe(404)
    expect(Object.keys(readMockDb().users)).toHaveLength(0)
  })
  it('opt-in: valid -> created once, duplicate phone -> not created again', async () => {
    const a = await api.saveBoard(meta)
    const b = await api.saveBoard(meta)
    expect(await api.optIn({ boardSecretKey: a.secretKey, phone: '98765 43210', consent: true })).toEqual({ created: true })
    expect(await api.optIn({ boardSecretKey: b.secretKey, phone: '+919876543210', consent: true })).toEqual({ created: false })
    expect(Object.keys(readMockDb().users)).toEqual(['+919876543210'])
  })
  it('photos-only boards cannot opt in', async () => {
    const { secretKey } = await api.saveBoard({ ...meta, mode: 'photos_only', goals: [] })
    expect(await status(api.optIn({ boardSecretKey: secretKey, phone: '9876543210', consent: true }))).toBe(400)
  })
  it('delete removes the board and the user when they have no other boards; a second delete is 404', async () => {
    const a = await api.saveBoard(meta)
    const b = await api.saveBoard(meta)
    await api.optIn({ boardSecretKey: a.secretKey, phone: '9876543210', consent: true })
    await api.optIn({ boardSecretKey: b.secretKey, phone: '9876543210', consent: true })
    await api.deleteBoard(a.secretKey)
    expect(Object.keys(readMockDb().users)).toHaveLength(1)
    await api.deleteBoard(b.secretKey)
    expect(Object.keys(readMockDb().users)).toHaveLength(0)
    expect(await status(api.deleteBoard(a.secretKey))).toBe(404)
  })
  it('ignores unknown event steps', async () => {
    await api.logEvent('s1', 'landing')
    await api.logEvent('s1', 'bogus' as never)
    expect(readMockDb().events).toHaveLength(1)
  })
})

describe('HttpApi (contract with the Worker routes)', () => {
  it('posts meta and image as multipart to /api/boards and returns the key', async () => {
    const f = vi.fn(async () => new Response(JSON.stringify({ secretKey: 'k'.repeat(43) }), { status: 201 }))
    vi.stubGlobal('fetch', f)
    const r = await new HttpApi().saveBoard(meta, jpeg())
    expect(r.secretKey).toHaveLength(43)
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('/api/boards')
    expect(init.method).toBe('POST')
    expect((init.body as FormData).get('meta')).toBe(JSON.stringify(meta))
  })
  it('maps error responses to ApiError with the server message', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ error: 'Image is too large' }), { status: 413 })))
    await expect(new HttpApi().saveBoard(meta, jpeg())).rejects.toMatchObject({ status: 413, message: 'Image is too large' })
  })
  it('opt-in reads 201 as created and 200 as existing', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })))
    expect(await new HttpApi().optIn({ boardSecretKey: 'k', phone: '+919876543210', consent: true })).toEqual({ created: false })
  })
  it('delete calls DELETE /api/boards/:key', async () => {
    const f = vi.fn(async () => new Response(null, { status: 204 }))
    vi.stubGlobal('fetch', f)
    await new HttpApi().deleteBoard('abc')
    expect((f.mock.calls[0] as unknown as [string, RequestInit])[0]).toBe('/api/boards/abc')
    expect((f.mock.calls[0] as unknown as [string, RequestInit])[1].method).toBe('DELETE')
  })
  it('logEvent never throws, even when the network fails', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    await expect(new HttpApi().logEvent('s', 'landing')).resolves.toBeUndefined()
  })
})
