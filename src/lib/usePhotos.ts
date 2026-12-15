import { useEffect, useState } from 'react'
import { getPhoto } from './photoStore'
import { isTooSmall } from './photoProcess'
import type { BoardPhoto } from '../themes/types'

export interface LoadedPhoto extends BoardPhoto {
  tooSmall: boolean
}

/**
 * One object URL per photo id, created once and kept until the photo is removed.
 * (Creating fresh URLs per screen and revoking them on a timer broke images that were still on screen.)
 */
const cache = new Map<string, LoadedPhoto | null>()
const pending = new Map<string, Promise<LoadedPhoto | null>>()

async function load(id: string): Promise<LoadedPhoto | null> {
  if (cache.has(id)) return cache.get(id) ?? null
  let p = pending.get(id)
  if (!p) {
    p = (async () => {
      const r = await getPhoto(id)
      if (!r || r.blob.size === 0) return null
      const photo: LoadedPhoto = {
        id,
        url: URL.createObjectURL(r.blob),
        width: r.width,
        height: r.height,
        tooSmall: isTooSmall(r.origWidth, r.origHeight),
      }
      cache.set(id, photo)
      return photo
    })().finally(() => pending.delete(id))
    pending.set(id, p)
  }
  return p
}

/** Forget a photo's URL (call after deleting the photo). */
export function forgetPhotoUrl(id?: string) {
  const ids = id ? [id] : [...cache.keys()]
  for (const k of ids) {
    const p = cache.get(k)
    if (p) URL.revokeObjectURL(p.url)
    cache.delete(k)
  }
}

export function usePhotos(ids: string[]) {
  const [photos, setPhotos] = useState<LoadedPhoto[]>([])
  const [missing, setMissing] = useState<string[]>([])
  const key = ids.join(',')
  useEffect(() => {
    let live = true
    ;(async () => {
      const loaded = await Promise.all(ids.map(load))
      if (!live) return
      setPhotos(loaded.filter((p): p is LoadedPhoto => !!p))
      setMissing(ids.filter((_, i) => !loaded[i]))
    })()
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return { photos, missing }
}
