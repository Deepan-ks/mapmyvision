import 'fake-indexeddb/auto'
import { describe, expect, it } from 'vitest'
import { addPhoto, clearPhotos, getPhoto, listPhotos, removePhoto } from '../src/lib/photoStore'

const rec = (id: string, t: number) => ({ id, blob: new Blob(['hello'], { type: 'image/jpeg' }), width: 10, height: 10, origWidth: 20, origHeight: 20, addedAt: t })

describe('photoStore', () => {
  it('adds, lists in order, removes and clears', async () => {
    await clearPhotos()
    await addPhoto(rec('b', 2))
    await addPhoto(rec('a', 1))
    expect((await listPhotos()).map((p) => p.id)).toEqual(['a', 'b'])
    expect((await getPhoto('a'))?.origWidth).toBe(20)
    const back = (await getPhoto('a'))!.blob
    expect(back.size).toBe(5)
    expect(back.type).toBe('image/jpeg')
    await removePhoto('a')
    expect(await getPhoto('a')).toBeUndefined()
    await clearPhotos()
    expect(await listPhotos()).toEqual([])
  })
})
