import { useEffect, useState } from 'react'
import { getPhoto } from './photoStore'
import { isTooSmall } from './photoProcess'
import type { BoardPhoto } from '../themes/types'

export interface LoadedPhoto extends BoardPhoto {
  tooSmall: boolean
}

/** Loads photo blobs for the given ids from IndexedDB as object URLs. Missing ids are reported. */
export function usePhotos(ids: string[]) {
  const [photos, setPhotos] = useState<LoadedPhoto[]>([])
  const [missing, setMissing] = useState<string[]>([])
  const key = ids.join(',')
  useEffect(() => {
    let live = true
    const urls: string[] = []
    ;(async () => {
      const out: LoadedPhoto[] = []
      const gone: string[] = []
      for (const id of ids) {
        const r = await getPhoto(id)
        if (!r) {
          gone.push(id)
          continue
        }
        const url = URL.createObjectURL(r.blob)
        urls.push(url)
        out.push({ id, url, width: r.width, height: r.height, tooSmall: isTooSmall(r.origWidth, r.origHeight) })
      }
      if (live) {
        setPhotos(out)
        setMissing(gone)
      }
    })()
    return () => {
      live = false
      setTimeout(() => urls.forEach(URL.revokeObjectURL), 15000)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
  return { photos, missing }
}
