import { HttpApi } from './http'
import { MockApi } from './mock'
import type { Api } from './types'

let api: Api | null = null

/** VITE_API=http uses the Worker; anything else uses the in-browser mock. */
export function getApi(): Api {
  if (!api) api = import.meta.env.VITE_API === 'http' ? new HttpApi() : new MockApi()
  return api
}
/** For tests. */
export const setApi = (a: Api | null) => (api = a)
export type { Api } from './types'
