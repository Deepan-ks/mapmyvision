import { ApiError, type BoardMeta, type EventStep } from '../shared/rules'
import type { Api, OptInInput } from './types'

async function fail(res: Response): Promise<never> {
  let msg = res.statusText || 'Request failed'
  try {
    const j = (await res.json()) as { error?: string }
    if (j.error) msg = j.error
  } catch {
    /* no JSON body */
  }
  throw new ApiError((res.status as ApiError['status']) ?? 500, msg)
}

/** Talks to the real backend (Cloudflare Worker) using the routes in the Project brief. Not used until VITE_API=http. */
export class HttpApi implements Api {
  constructor(private base = '') {}

  async logEvent(sessionId: string, step: EventStep) {
    const body = JSON.stringify({ sessionId, step })
    try {
      if (navigator.sendBeacon?.(`${this.base}/api/events`, new Blob([body], { type: 'application/json' }))) return
      await fetch(`${this.base}/api/events`, { method: 'POST', headers: { 'content-type': 'application/json' }, body, keepalive: true })
    } catch {
      /* analytics must never break the app */
    }
  }

  async saveBoard(meta: BoardMeta, image?: Blob) {
    const fd = new FormData()
    fd.append('meta', JSON.stringify(meta))
    if (image) fd.append('image', image, 'board.jpg')
    const res = await fetch(`${this.base}/api/boards`, { method: 'POST', body: fd })
    if (!res.ok) return fail(res)
    return (await res.json()) as { secretKey: string }
  }

  async deleteBoard(secretKey: string) {
    const res = await fetch(`${this.base}/api/boards/${encodeURIComponent(secretKey)}`, { method: 'DELETE' })
    if (!res.ok) return fail(res)
  }

  async optIn(input: OptInInput) {
    const res = await fetch(`${this.base}/api/optin`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(input) })
    if (!res.ok) return fail(res)
    return { created: res.status === 201 }
  }
}
