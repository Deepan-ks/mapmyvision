import { ACCENTS, accentHex, type AccentKey } from '../lib/colour'
import { useRef, useState, type ReactNode } from 'react'
import { AREAS, MAX_AREAS, MAX_GOAL_LEN, type Action, type WizardState } from './state'
import { MAX_PHOTOS, processPhoto } from '../lib/photoProcess'
import { addPhoto, removePhoto } from '../lib/photoStore'
import { forgetPhotoUrl, usePhotos } from '../lib/usePhotos'
import { moveItem } from '../lib/order'
import { BOARD_SIZES, SIZE_KEYS } from '../lib/sizes'
import { THEMES } from '../themes'
import { BoardPreview } from '../BoardStage'
import { zoomCrop, DEFAULT_CROP, MAX_ZOOM, MIN_ZOOM } from '../themes/crop'
import type { BoardGoal } from '../themes/types'
import { Button } from '../ui/Button'
import { Check, ChevronLeft, ChevronRight, Close, Plus, Warn } from '../ui/icons'

export interface StepProps {
  s: WizardState
  d: (a: Action) => void
  /** Phones only: the live board, to place where this step wants it. Null on desktop (it is in the side pane). */
  stage?: ReactNode
  selected?: string | null
  onSelect?: (id: string | null) => void
  mode?: 'reframe' | 'swap'
  onMode?: (m: 'reframe' | 'swap') => void
}

export const goalList = (s: WizardState): BoardGoal[] =>
  s.path === 'goals' ? s.areas.map((a) => ({ area: a, text: (s.goals[a] ?? '').trim() })).filter((g) => g.text) : []

/** Photos with the crop chosen in the Adjust step applied. */
export const withCrops = <T extends { id: string }>(photos: T[], crops: WizardState['crops']) => photos.map((p) => ({ ...p, crop: crops[p.id] }))

const Lead = ({ title, children }: { title: string; children?: ReactNode }) => (
  <div className="space-y-1.5">
    <h2 className="text-3xl font-semibold">{title}</h2>
    {children && <p className="max-w-prose text-slate">{children}</p>}
  </div>
)

export function Areas({ s, d }: StepProps) {
  const full = s.areas.length >= MAX_AREAS
  return (
    <>
      <Lead title="Pick up to 3 areas of life">Each one gets a goal on your board. You have picked {s.areas.length} of {MAX_AREAS}.</Lead>
      <div className="flex flex-wrap gap-2.5">
        {AREAS.map((a) => {
          const on = s.areas.includes(a)
          return (
            <button
              key={a}
              data-testid={`area-${a}`}
              aria-pressed={on}
              onClick={() => d({ type: 'toggleArea', area: a })}
              className={`press inline-flex min-h-12 items-center gap-2 rounded-full border px-5 font-semibold ${on ? 'border-cobalt bg-cobalt text-white' : 'border-mist bg-print hover:border-ink'}`}
            >
              {on && <Check width={18} height={18} />}
              {a}
            </button>
          )
        })}
      </div>
      {full && (
        <p role="status" className="text-sm font-medium text-danger">
          You can pick at most {MAX_AREAS} areas. Remove one to choose another.
        </p>
      )}
    </>
  )
}

export function Goals({ s, d }: StepProps) {
  return (
    <>
      <Lead title="What do you want from each?">One line is enough. It appears on your board.</Lead>
      <div className="space-y-5">
        {s.areas.map((a) => {
          const len = (s.goals[a] ?? '').length
          return (
            <label key={a} className="block">
              <span className="font-semibold">{a}</span>
              <input
                data-testid={`goal-${a}`}
                maxLength={MAX_GOAL_LEN}
                value={s.goals[a] ?? ''}
                onChange={(e) => d({ type: 'setGoal', area: a, text: e.target.value })}
                className="mt-1.5 min-h-12 w-full rounded-control border border-mist bg-print px-4 text-lg placeholder:text-slate/70 focus:border-cobalt"
                placeholder="For example: run my first 10K"
                enterKeyHint="next"
              />
              <span className={`mt-1 block text-right text-xs ${len > MAX_GOAL_LEN - 20 ? 'text-danger' : 'text-slate'}`}>{len}/{MAX_GOAL_LEN}</span>
            </label>
          )
        })}
      </div>
    </>
  )
}

export function Photos({ s, d }: StepProps) {
  const { photos, missing } = usePhotos(s.photoIds)
  const [msg, setMsg] = useState('')
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null)
  const input = useRef<HTMLInputElement>(null)
  const busy = progress !== null
  const anySmall = photos.some((p) => p.tooSmall)

  async function onFiles(files: FileList | null) {
    if (!files || !files.length) return
    const list = Array.from(files)
    const ids = [...s.photoIds]
    const notes: string[] = []
    const queue = list.filter((f) => {
      if (!f.type.startsWith('image/')) {
        notes.push(`${f.name} is not a photo, so it was skipped.`)
        return false
      }
      return true
    })
    setProgress({ done: 0, total: queue.length })
    let done = 0
    for (const f of queue) {
      if (ids.length >= MAX_PHOTOS) {
        notes.push(`The limit is ${MAX_PHOTOS} photos. The rest were not added.`)
        break
      }
      try {
        const p = await processPhoto(f)
        const id = crypto.randomUUID()
        await addPhoto({ id, blob: p.blob, width: p.width, height: p.height, origWidth: p.origWidth, origHeight: p.origHeight, addedAt: Date.now() })
        ids.push(id)
        d({ type: 'setPhotos', ids: [...ids] })
      } catch (err) {
        console.warn('photo intake failed', err)
        notes.push(`${f.name} could not be read. Try saving it as a JPEG.`)
      }
      setProgress({ done: ++done, total: queue.length })
    }
    setMsg([...new Set(notes)].join(' '))
    setProgress(null)
    if (input.current) input.current.value = ''
  }

  async function remove(id: string) {
    await removePhoto(id)
    forgetPhotoUrl(id)
    d({ type: 'setPhotos', ids: s.photoIds.filter((x) => x !== id) })
  }

  const full = s.photoIds.length >= MAX_PHOTOS
  return (
    <>
      <Lead title="Add your photos">
        Up to {MAX_PHOTOS}. The first is the main photo in most templates. They are resized and kept on this device only.
      </Lead>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4" aria-label={`${s.photoIds.length} of ${MAX_PHOTOS} photos added`}>
        {!full && (
          <div className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-print border-2 border-dashed ${busy ? 'border-mist text-slate' : 'border-cobalt/60 bg-cobalt-wash text-cobalt'}`}>
            <Plus width={28} height={28} />
            <span className="text-sm font-semibold">{busy ? `${progress!.done}/${progress!.total}` : s.photoIds.length ? 'Add more' : 'Add photos'}</span>
            <input ref={input} data-testid="photo-input" aria-label="Add photos" type="file" accept="image/*" multiple disabled={busy} onChange={(e) => onFiles(e.target.files)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
          </div>
        )}
        {photos.map((p, i) => (
          <div key={p.id} data-testid="photo-item" className="relative aspect-square overflow-hidden rounded-print bg-mist shadow-print">
            <img src={p.url} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
            <span className={`absolute left-1.5 top-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${i === 0 ? 'bg-marigold text-ink' : 'bg-ink/70 text-white'}`}>{i === 0 ? 'Main' : i + 1}</span>
            <button aria-label="Remove photo" onClick={() => remove(p.id)} className="press absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-white">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/70"><Close width={16} height={16} /></span>
            </button>
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/70 to-transparent p-1 pt-5">
              <button aria-label="Move photo earlier" disabled={i === 0} onClick={() => d({ type: 'setPhotos', ids: moveItem(s.photoIds, i, i - 1) })} className="press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-25">
                <ChevronLeft width={18} height={18} />
              </button>
              <button aria-label="Move photo later" disabled={i === photos.length - 1} onClick={() => d({ type: 'setPhotos', ids: moveItem(s.photoIds, i, i + 1) })} className="press flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white disabled:opacity-25">
                <ChevronRight width={18} height={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
      {busy && <p aria-live="polite" className="text-sm text-slate">Adding photo {Math.min(progress!.done + 1, progress!.total)} of {progress!.total}…</p>}
      {msg && (
        <p role="alert" className="flex gap-2 text-sm font-medium text-danger">
          <Warn width={18} height={18} className="mt-0.5 shrink-0" />
          {msg}
        </p>
      )}
      {missing.length > 0 && <p className="text-sm text-slate">{missing.length} photo(s) were no longer on this device and were removed from your board.</p>}
      {anySmall && <p className="text-sm text-slate">Photos marked small may look soft in an A4 print. They are fine for a phone wallpaper.</p>}
    </>
  )
}

export function Template({ s, d }: StepProps) {
  const { photos } = usePhotos(s.photoIds)
  const goals = goalList(s)
  return (
    <>
      <Lead title="Choose a template">Previews use your own photos.</Lead>
      <div className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-3 lg:-mx-8 lg:px-8" style={{ scrollbarWidth: 'none' }}>
        {THEMES.map((t) => {
          const on = s.templateId === t.id
          return (
            <button
              key={t.id}
              data-testid={`theme-${t.id}`}
              aria-pressed={on}
              onClick={() => d({ type: 'setTemplate', id: t.id })}
              className={`press w-[58%] shrink-0 snap-center rounded-sheet p-2.5 text-left sm:w-56 ${on ? 'bg-print ring-2 ring-cobalt shadow-print' : 'bg-print/60 ring-1 ring-mist'}`}
            >
              <BoardPreview themeId={t.id} photos={withCrops(photos, s.crops)} goals={goals} sizeKey="story" showText={s.path === 'goals'} accent={accentHex(s.accent)} />
              <span className="mt-2 flex items-center justify-between px-1 font-semibold">
                {t.name}
                {on && <Check width={18} height={18} className="text-cobalt" />}
              </span>
            </button>
          )
        })}
      </div>
      {s.templateId === 'onecolour' && (
        <div className="space-y-2" role="group" aria-label="Board colour">
          <p className="font-semibold">Pick your colour</p>
          <div className="flex flex-wrap gap-3">
            {(Object.keys(ACCENTS) as AccentKey[]).map((k) => (
              <button
                key={k}
                type="button"
                data-testid={`accent-${k}`}
                aria-label={ACCENTS[k].name}
                aria-pressed={s.accent === k}
                onClick={() => d({ type: 'setAccent', key: k })}
                className={`press flex h-12 w-12 items-center justify-center rounded-full ring-offset-2 ring-offset-lightbox ${s.accent === k ? 'ring-2 ring-ink' : ''}`}
                style={{ background: ACCENTS[k].hex }}
              >
                {s.accent === k && <Check width={20} height={20} className="text-white" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

export function Size({ s, d, stage }: StepProps) {
  const { photos } = usePhotos(s.photoIds)
  const small = photos.filter((p) => p.tooSmall).length
  return (
    <>
      <Lead title="Choose a size" />
      {stage}
      <div className="space-y-2.5">
        {SIZE_KEYS.map((k) => {
          const z = BOARD_SIZES[k]
          const on = s.sizeKey === k
          return (
            <button
              key={k}
              data-testid={`size-${k}`}
              aria-pressed={on}
              onClick={() => d({ type: 'setSize', key: k })}
              className={`press flex w-full items-center gap-4 rounded-control p-3 text-left ${on ? 'bg-print ring-2 ring-cobalt' : 'bg-print/60 ring-1 ring-mist hover:ring-ink'}`}
            >
              <span className="flex h-14 w-14 items-center justify-center">
                <span className={`block rounded-[3px] border-2 ${on ? 'border-cobalt bg-cobalt-wash' : 'border-slate'}`} style={{ height: 48, width: Math.round((48 * z.width) / z.height) }} />
              </span>
              <span className="flex-1">
                <span className="block font-semibold">{z.label}</span>
                <span className="block text-sm text-slate">{z.ratio}, {z.width} × {z.height} px</span>
              </span>
              {on && <Check className="text-cobalt" />}
            </button>
          )
        })}
      </div>
      {s.sizeKey === 'a4' && small > 0 && (
        <p role="status" className="flex gap-2 text-sm font-medium text-danger">
          <Warn width={18} height={18} className="mt-0.5 shrink-0" />
          {small} photo(s) are low resolution and may look soft in an A4 print.
        </p>
      )}
    </>
  )
}

export function Adjust({ s, d, stage, selected, mode = 'reframe', onMode }: StepProps) {
  const crop = (selected && s.crops[selected]) || DEFAULT_CROP
  return (
    <>
      <Lead title="Adjust your photos">
        {mode === 'swap'
          ? 'Drag a photo onto another one to swap their places, or tap one photo and then the other.'
          : 'Tap a photo, then drag it to choose what shows. If it will not move, zoom in first: a photo that already fits its frame has nothing to slide.'}
      </Lead>
      <div role="group" aria-label="What to do with photos" className="grid grid-cols-2 gap-1 rounded-control bg-mist/60 p-1">
        {([['reframe', 'Move inside frame'], ['swap', 'Swap places']] as const).map(([m, label]) => (
          <button
            key={m}
            type="button"
            data-testid={`mode-${m}`}
            aria-pressed={mode === m}
            onClick={() => onMode?.(m)}
            className={`press min-h-11 rounded-[10px] text-sm font-semibold ${mode === m ? 'bg-print text-ink shadow-print' : 'text-slate'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {stage}
      <div className="space-y-3 rounded-sheet bg-print p-4 shadow-print">
        <div className="flex items-center justify-between">
          <label htmlFor="zoom" className="font-semibold">Zoom</label>
          <span className="text-sm text-slate" aria-hidden>{crop.zoom.toFixed(1)}×</span>
        </div>
        <input
          id="zoom"
          data-testid="zoom"
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.05}
          value={crop.zoom}
          disabled={!selected || mode === 'swap'}
          onChange={(e) => selected && d({ type: 'setCrop', id: selected, crop: zoomCrop(crop, Number(e.target.value)) })}
          className="h-10 w-full accent-cobalt"
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-slate">{selected ? 'Photo selected.' : 'Select a photo on the board.'}</p>
          <Button data-testid="reset-photo" variant="secondary" className="min-h-11 px-4 text-sm" disabled={!selected} onClick={() => selected && d({ type: 'resetCrop', id: selected })}>
            Reset this photo
          </Button>
        </div>
      </div>
    </>
  )
}
