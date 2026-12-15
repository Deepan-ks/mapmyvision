import { useEffect, useRef, useState } from 'react'
import { ExportNode } from '../BoardStage'
import { downloadBlob, exportBoard, exportFilename } from '../lib/exportBoard'
import { BOARD_SIZES, SIZE_KEYS, type BoardSizeKey } from '../lib/sizes'
import { makeFixturePhotos } from '../fixtures/photos'
import type { BoardPhoto } from '../themes/types'

export function Spike() {
  const [photos, setPhotos] = useState<BoardPhoto[]>([])
  const [size, setSize] = useState<BoardSizeKey>('story')
  const [status, setStatus] = useState('Loading fixtures…')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    makeFixturePhotos(15).then((p) => {
      setPhotos(p)
      setStatus('Ready')
    })
  }, [])

  async function run(key: BoardSizeKey) {
    if (!ref.current) return
    setSize(key)
    setStatus('Exporting…')
    await new Promise((r) => setTimeout(r, 50))
    try {
      await downloadBlob(await exportBoard(ref.current, key), exportFilename(key))
      setStatus('Done ' + key)
    } catch (e) {
      setStatus('Error: ' + (e as Error).message)
    }
  }

  return (
    <div className="p-4 space-y-3">
      <h1 className="text-xl font-bold">Export spike</h1>
      <p data-testid="status">{status}</p>
      {SIZE_KEYS.map((k) => (
        <button key={k} disabled={!photos.length} onClick={() => run(k)} data-testid={`export-${k}`} className="block w-full rounded bg-stone-900 text-white py-3 disabled:opacity-40">
          Download {BOARD_SIZES[k].label} ({BOARD_SIZES[k].width}×{BOARD_SIZES[k].height})
        </button>
      ))}
      {photos.length > 0 && <ExportNode nodeRef={ref} themeId="bento" photos={photos} goals={[{ area: 'Career', text: 'Placeholder goal' }]} sizeKey={size} showText />}
    </div>
  )
}
