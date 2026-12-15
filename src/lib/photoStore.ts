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

/** What is actually stored: raw bytes, not a Blob (Safari is unreliable at reading Blobs back from IndexedDB). */
interface StoredPhoto extends Omit<PhotoRecord, 'blob'> {
  data: ArrayBuffer
  type: string
}

function toBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === 'function') return blob.arrayBuffer()
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as ArrayBuffer)
    r.onerror = () => rej(r.error)
    r.readAsArrayBuffer(blob)
  })
}

const fromStored = ({ data, type, ...rest }: StoredPhoto): PhotoRecord => ({ ...rest, blob: new Blob([data], { type }) })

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

export async function addPhoto(p: PhotoRecord): Promise<void> {
  const { blob, ...rest } = p
  const stored: StoredPhoto = { ...rest, data: await toBuffer(blob), type: blob.type || 'image/jpeg' }
  await run('readwrite', (s) => s.put(stored))
}
export const removePhoto = (id: string) => run('readwrite', (s) => s.delete(id)).then(() => undefined)
export const clearPhotos = () => run('readwrite', (s) => s.clear()).then(() => undefined)
export const getPhoto = async (id: string) => {
  const r = await run<StoredPhoto | undefined>('readonly', (s) => s.get(id))
  return r ? fromStored(r) : undefined
}
export const listPhotos = async () =>
  (await run<StoredPhoto[]>('readonly', (s) => s.getAll())).sort((a, b) => a.addedAt - b.addedAt).map(fromStored)
