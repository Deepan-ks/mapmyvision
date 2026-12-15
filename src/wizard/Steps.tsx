import { useRef, useState } from 'react'
import { AREAS, MAX_AREAS, MAX_GOAL_LEN, type Action, type WizardState } from './state'
import { MAX_PHOTOS, processPhoto } from '../lib/photoProcess'
import { addPhoto, removePhoto } from '../lib/photoStore'
import { forgetPhotoUrl, usePhotos } from '../lib/usePhotos'
import { moveItem } from '../lib/order'
import { BOARD_SIZES, SIZE_KEYS } from '../lib/sizes'
import { THEMES } from '../themes'
import { Board, BoardPreview } from '../BoardStage'
import { zoomCrop, DEFAULT_CROP, MAX_ZOOM, MIN_ZOOM } from '../themes/crop'
import type { BoardGoal } from '../themes/types'

interface P {
  s: WizardState
  d: (a: Action) => void
}

export const goalList = (s: WizardState): BoardGoal[] =>
  s.path === 'goals' ? s.areas.map((a) => ({ area: a, text: (s.goals[a] ?? '').trim() })).filter((g) => g.text) : []

/** Photos with the crop chosen in the Adjust step applied. */
export const withCrops = <T extends { id: string }>(photos: T[], crops: WizardState['crops']) => photos.map((p) => ({ ...p, crop: crops[p.id] }))

const btn = 'rounded-xl px-4 py-3 font-semibold'

export function Welcome({ d }: P) {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold" style={{ fontFamily: '"Playfair Display", serif' }}>Map your vision</h1>
      <p className="text-stone-600">Build a beautiful vision board in a minute. Your photos never leave your phone.</p>
      <button data-testid="path-goals" className={`${btn} w-full bg-stone-900 text-white`} onClick={() => d({ type: 'choosePath', path: 'goals' })}>
        With goals
      </button>
      <button data-testid="path-photos" className={`${btn} w-full border border-stone-900`} onClick={() => d({ type: 'choosePath', path: 'photos_only' })}>
        Photos only
      </button>
    </div>
  )
}

export function Areas({ s, d }: P) {
  const full = s.areas.length >= MAX_AREAS
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Pick up to {MAX_AREAS} life areas</h2>
      <div className="flex flex-wrap gap-2">
        {AREAS.map((a) => {
          const on = s.areas.includes(a)
          return (
            <button key={a} data-testid={`area-${a}`} aria-pressed={on} onClick={() => d({ type: 'toggleArea', area: a })} className={`rounded-full px-4 py-2 border ${on ? 'bg-stone-900 text-white' : 'bg-white'}`}>
              {a}
            </button>
          )
        })}
      </div>
      {full && <p role="status" className="text-sm text-amber-700">You can pick at most {MAX_AREAS} areas. Remove one to choose another.</p>}
    </div>
  )
}

export function Goals({ s, d }: P) {
  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">One goal for each area</h2>
      {s.areas.map((a) => (
        <label key={a} className="block">
          <span className="text-sm font-semibold">{a}</span>
          <input
            data-testid={`goal-${a}`}
            maxLength={MAX_GOAL_LEN}
            value={s.goals[a] ?? ''}
            onChange={(e) => d({ type: 'setGoal', area: a, text: e.target.value })}
            className="mt-1 w-full rounded-lg border p-3"
            placeholder="What do you want to achieve?"
          />
          <span className="text-xs text-stone-500">{(s.goals[a] ?? '').length}/{MAX_GOAL_LEN}</span>
        </label>
      ))}
    </div>
  )
}

export function Photos({ s, d }: P) {
  const { photos, missing } = usePhotos(s.photoIds)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  async function onFiles(files: FileList | null) {
    if (!files) return
    setBusy(true)
    const ids = [...s.photoIds]
    const notes: string[] = []
    for (const f of Array.from(files)) {
      if (!f.type.startsWith('image/')) {
        notes.push(`${f.name} is not an image.`)
        continue
      }
      if (ids.length >= MAX_PHOTOS) {
        notes.push(`You can add up to ${MAX_PHOTOS} photos.`)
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
        notes.push(`Could not read ${f.name}.`)
      }
    }
    setMsg([...new Set(notes)].join(' '))
    setBusy(false)
    if (input.current) input.current.value = ''
  }

  async function remove(id: string) {
    await removePhoto(id)
    forgetPhotoUrl(id)
    d({ type: 'setPhotos', ids: s.photoIds.filter((x) => x !== id) })
  }

  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Add your photos ({s.photoIds.length}/{MAX_PHOTOS})</h2>
      <p className="text-sm text-stone-600">The first photo is the main one in most templates. Use the arrows to change the order.</p>
      <input ref={input} data-testid="photo-input" type="file" accept="image/*" multiple disabled={busy} onChange={(e) => onFiles(e.target.files)} className="block w-full" />
      {busy && <p role="status">Processing photos…</p>}
      {msg && <p role="alert" className="text-sm text-red-700">{msg}</p>}
      {missing.length > 0 && <p className="text-sm text-amber-700">{missing.length} photo(s) were not found and were dropped.</p>}
      <div className="grid grid-cols-3 gap-2">
        {photos.map((p, i) => (
          <div key={p.id} className="relative" data-testid="photo-item">
            <img src={p.url} alt="" className="aspect-square w-full rounded-lg object-cover" />
            <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 text-xs text-white">{i === 0 ? 'Main' : i + 1}</span>
            {p.tooSmall && <span className="absolute bottom-8 left-1 rounded bg-amber-500 px-1 text-xs">Small</span>}
            <button aria-label="Remove photo" onClick={() => remove(p.id)} className="absolute right-1 top-1 rounded-full bg-black/70 px-2 text-white">×</button>
            <div className="mt-1 flex justify-between">
              <button aria-label="Move photo earlier" disabled={i === 0} onClick={() => d({ type: 'setPhotos', ids: moveItem(s.photoIds, i, i - 1) })} className="rounded border px-3 py-1 disabled:opacity-30">←</button>
              <button aria-label="Move photo later" disabled={i === photos.length - 1} onClick={() => d({ type: 'setPhotos', ids: moveItem(s.photoIds, i, i + 1) })} className="rounded border px-3 py-1 disabled:opacity-30">→</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function Template({ s, d }: P) {
  const { photos } = usePhotos(s.photoIds)
  const goals = goalList(s)
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Choose a template</h2>
      <div className="grid grid-cols-2 gap-3">
        {THEMES.map((t) => (
          <button key={t.id} data-testid={`theme-${t.id}`} aria-pressed={s.templateId === t.id} onClick={() => d({ type: 'setTemplate', id: t.id })} className={`rounded-xl border-2 p-2 text-left ${s.templateId === t.id ? 'border-stone-900' : 'border-transparent bg-white'}`}>
            <BoardPreview themeId={t.id} photos={withCrops(photos, s.crops)} goals={goals} sizeKey="story" showText={s.path === 'goals'} />
            <div className="mt-1 text-sm font-semibold">{t.name}</div>
          </button>
        ))}
      </div>
    </div>
  )
}

export function Size({ s, d }: P) {
  const { photos } = usePhotos(s.photoIds)
  const small = photos.filter((p) => p.tooSmall).length
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Choose a size</h2>
      {SIZE_KEYS.map((k) => (
        <button key={k} data-testid={`size-${k}`} aria-pressed={s.sizeKey === k} onClick={() => d({ type: 'setSize', key: k })} className={`block w-full rounded-xl border-2 p-4 text-left ${s.sizeKey === k ? 'border-stone-900 bg-white' : 'border-transparent bg-white/60'}`}>
          <div className="font-semibold">{BOARD_SIZES[k].label}</div>
          <div className="text-sm text-stone-500">{BOARD_SIZES[k].ratio} · {BOARD_SIZES[k].width}×{BOARD_SIZES[k].height}</div>
        </button>
      ))}
      {s.sizeKey === 'a4' && small > 0 && (
        <p role="status" className="text-sm text-amber-700">{small} photo(s) are low resolution and may look soft in an A4 print.</p>
      )}
    </div>
  )
}

export function Adjust({ s, d }: P) {
  const { photos } = usePhotos(s.photoIds)
  const [selected, setSelected] = useState<string | null>(null)
  const goals = goalList(s)
  const crop = (selected && s.crops[selected]) || DEFAULT_CROP
  return (
    <div className="space-y-3">
      <h2 className="text-xl font-bold">Adjust your photos</h2>
      <p className="text-sm text-stone-600">Tap a photo, then drag it to choose what shows. If it will not move, zoom in first: a photo that already fits its frame has nothing to slide.</p>
      <BoardPreview
        themeId={s.templateId}
        photos={withCrops(photos, s.crops)}
        goals={goals}
        sizeKey={s.sizeKey}
        showText={s.path === 'goals'}
        adjust={{ selectedId: selected, onSelect: setSelected, onCrop: (id, c) => d({ type: 'setCrop', id, crop: c }) }}
      />
      <div className="space-y-2 rounded-xl bg-white p-3">
        <label className="block text-sm font-semibold" htmlFor="zoom">Zoom</label>
        <input
          id="zoom"
          data-testid="zoom"
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.05}
          value={crop.zoom}
          disabled={!selected}
          onChange={(e) => selected && d({ type: 'setCrop', id: selected, crop: zoomCrop(crop, Number(e.target.value)) })}
          className="w-full"
        />
        <button data-testid="reset-photo" disabled={!selected} onClick={() => selected && d({ type: 'resetCrop', id: selected })} className="rounded-lg border px-3 py-2 text-sm font-semibold disabled:opacity-40">
          Reset this photo
        </button>
        {!selected && <p className="text-xs text-stone-500">Select a photo first.</p>}
      </div>
    </div>
  )
}

export { Board }
