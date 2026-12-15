import type { BoardMeta, EventStep } from '../shared/rules'

export interface OptInInput {
  boardSecretKey: string
  phone: string
  consent: true
}

/** The whole backend surface the front end uses. Routes match the Project brief's API table. */
export interface Api {
  /** POST /api/events. Fire and forget; never throws. */
  logEvent(sessionId: string, step: EventStep): Promise<void>
  /** POST /api/boards (multipart: meta JSON, optional image) -> 201 {secretKey} */
  saveBoard(meta: BoardMeta, image?: Blob): Promise<{ secretKey: string }>
  /** DELETE /api/boards/:secretKey -> 204 */
  deleteBoard(secretKey: string): Promise<void>
  /** POST /api/optin -> 201 (created) or 200 (phone already known) */
  optIn(input: OptInInput): Promise<{ created: boolean }>
}
