import { useRef, useState } from 'react'
import type { Action, WizardState } from './state'
import { goalList, withCrops } from './Steps'
import { usePhotos } from '../lib/usePhotos'
import { BoardPreview, ExportNode } from '../BoardStage'
import { downloadBlob, exportBoard, exportFilename } from '../lib/exportBoard'
import { makeStoredCopy } from '../lib/storedCopy'
import { getApi } from '../api'
import { logEvent } from '../lib/events'
import { ApiError, type BoardMeta } from '../shared/rules'

export const boardMeta = (s: WizardState): BoardMeta => ({
  template: s.templateId,
  size: s.sizeKey,
  mode: s.path === 'goals' ? 'goals' : 'photos_only',
  goals: goalList(s),
})

export function Download({ s, d }: { s: WizardState; d: (a: Action) => void }) {
  const { photos } = usePhotos(s.photoIds)
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const [save, setSave] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const goals = goalList(s)
  const cropped = withCrops(photos, s.crops)
  const showText = s.path === 'goals'

  async function go() {
    if (!ref.current) return
    setState('busy')
    setSaveMsg('')
    let png: Blob
    try {
      png = await exportBoard(ref.current, s.sizeKey)
      await downloadBlob(png, exportFilename(s.sizeKey))
      setState('done')
      logEvent('downloaded')
    } catch {
      setState('error')
      return
    }
    if (!save) return
    try {
      const copy = await makeStoredCopy(png)
      const { secretKey } = await getApi().saveBoard(boardMeta(s), copy)
      d({ type: 'setBoardKey', key: secretKey })
      logEvent('board_saved')
      setSaveMsg('Saved online. You can delete it any time from the Privacy page.')
    } catch (e) {
      setSaveMsg(e instanceof ApiError && e.status === 413 ? 'Your board is too large to save online.' : 'Your image downloaded, but saving it online failed.')
    }
  }

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Your board</h2>
      <BoardPreview themeId={s.templateId} photos={cropped} goals={goals} sizeKey={s.sizeKey} showText={showText} />
      {photos.length > 0 && <ExportNode nodeRef={ref} themeId={s.templateId} photos={cropped} goals={goals} sizeKey={s.sizeKey} showText={showText} />}
      <label className="flex items-start gap-3 rounded-xl bg-white p-3 text-sm">
        <input data-testid="save-online" type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="mt-1 h-5 w-5" />
        <span>
          <b>Save my board online</b>
          <br />
          <span className="text-stone-600">Optional. Stores a copy of the finished board (not your original photos) behind a private link. You can delete it any time.</span>
        </span>
      </label>
      <button data-testid="download" disabled={state === 'busy' || !photos.length} onClick={go} className="w-full rounded-xl bg-stone-900 px-4 py-3 font-semibold text-white disabled:opacity-50">
        {state === 'busy' ? 'Preparing…' : state === 'error' ? 'Try again' : 'Download'}
      </button>
      {state === 'error' && <p role="alert" className="text-sm text-red-700">Something went wrong creating your image.</p>}
      {state === 'done' && <p role="status" className="text-sm text-green-700">Saved as {exportFilename(s.sizeKey)}.</p>}
      {saveMsg && (
        <p data-testid="save-msg" role="status" className="text-sm text-stone-700">
          {saveMsg} <a href="#delete" className="underline">Delete it</a>
        </p>
      )}
    </div>
  )
}
