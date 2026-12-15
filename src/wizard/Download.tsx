import { useRef, useState } from 'react'
import type { Action, WizardState } from './state'
import { accentHex } from '../lib/colour'
import { goalList, withCrops, type StepProps } from './Steps'
import { usePhotos } from '../lib/usePhotos'
import { ExportNode } from '../BoardStage'
import { downloadBlob, exportBoard, exportFilename } from '../lib/exportBoard'
import { makeStoredCopy } from '../lib/storedCopy'
import { getApi } from '../api'
import { logEvent } from '../lib/events'
import { ApiError, type BoardMeta } from '../shared/rules'
import { THEMES } from '../themes'
import { BOARD_SIZES } from '../lib/sizes'
import { Button } from '../ui/Button'
import { Check, Download as DownloadIcon, Warn } from '../ui/icons'

export const boardMeta = (s: WizardState): BoardMeta => ({
  template: s.templateId,
  size: s.sizeKey,
  mode: s.path === 'goals' ? 'goals' : 'photos_only',
  goals: goalList(s),
})

export function Download({ s, d, stage }: StepProps & { d: (a: Action) => void }) {
  const { photos } = usePhotos(s.photoIds)
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const [save, setSave] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')
  const goals = goalList(s)
  const cropped = withCrops(photos, s.crops)
  const showText = s.path === 'goals'
  const size = BOARD_SIZES[s.sizeKey]
  const themeName = THEMES.find((t) => t.id === s.templateId)?.name ?? ''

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
      setSaveMsg('Saved online behind a private link.')
    } catch (e) {
      setSaveMsg(e instanceof ApiError && e.status === 413 ? 'This board is too large to save online.' : 'Your image downloaded, but saving it online failed.')
    }
  }

  return (
    <>
      <div className="space-y-1.5">
        <h2 className="text-3xl font-semibold">Your board</h2>
        <p className="text-slate">{themeName}, {size.label.toLowerCase()}, {photos.length} {photos.length === 1 ? 'photo' : 'photos'}.</p>
      </div>
      {stage}
      {photos.length > 0 && <ExportNode nodeRef={ref} themeId={s.templateId} photos={cropped} goals={goals} sizeKey={s.sizeKey} showText={showText} accent={accentHex(s.accent)} />}

      <label className="flex min-h-14 items-start gap-3 rounded-control bg-print p-4 ring-1 ring-mist">
        <input data-testid="save-online" type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-cobalt" />
        <span>
          <span className="block font-semibold">Save my board online</span>
          <span className="block text-sm text-slate">Optional. Keeps a copy of the finished board, not your original photos, behind a private link. You can delete it any time.</span>
        </span>
      </label>

      <Button data-testid="download" className="w-full" disabled={state === 'busy' || !photos.length} onClick={go}>
        <DownloadIcon width={20} height={20} />
        {state === 'busy' ? 'Preparing your image…' : state === 'error' ? 'Try again' : 'Download'}
      </Button>
      {state === 'error' && (
        <p role="alert" className="flex gap-2 text-sm font-medium text-danger">
          <Warn width={18} height={18} className="mt-0.5 shrink-0" />
          The image could not be created. Try again, or choose a smaller size.
        </p>
      )}
      {state === 'done' && (
        <p role="status" className="flex gap-2 text-sm font-medium text-ok">
          <Check width={18} height={18} className="mt-0.5 shrink-0" />
          Downloaded. Saved as {exportFilename(s.sizeKey)}.
        </p>
      )}
      {saveMsg && (
        <p data-testid="save-msg" className="text-sm text-slate">
          {saveMsg} <a href="#delete" className="py-3 underline underline-offset-2">Delete it</a>
        </p>
      )}
    </>
  )
}
