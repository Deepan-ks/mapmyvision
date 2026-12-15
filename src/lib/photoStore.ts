export interface PhotoRecord {
  id: string
  blob: Blob
  width: number
  height: number
  origWidth: number
  origHeight: number
  addedAt: number
}

const DB = 'mmv'
const STORE = 'photos'

function open(): Promise<IDBDatabase> {
  return new Promise((res, rej) => {
    const req = indexedDB.open(DB, 1)
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' })
    req.onsuccess = () => res(req.result)
    req.onerror = () => rej(req.error)
  })
}

async function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open()
  return new Promise<T>((res, rej) => {
    const tx = db.transaction(STORE, mode)
    const req = fn(tx.objectStore(STORE))
    tx.oncomplete = () => {
      db.close()
      res(req.result)
    }
    tx.onerror = () => rej(tx.error)
  })
}

export const addPhoto = (p: PhotoRecord) => run('readwrite', (s) => s.put(p)).then(() => undefined)
export const removePhoto = (id: string) => run('readwrite', (s) => s.delete(id)).then(() => undefined)
export const clearPhotos = () => run('readwrite', (s) => s.clear()).then(() => undefined)
export const getPhoto = (id: string) => run<PhotoRecord | undefined>('readonly', (s) => s.get(id))
export const listPhotos = async () => (await run<PhotoRecord[]>('readonly', (s) => s.getAll())).sort((a, b) => a.addedAt - b.addedAt)
