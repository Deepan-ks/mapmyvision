import { useEffect, useReducer, useRef, useState } from 'react'
import { canProceed, loadState, reducer, saveState, stepsFor, type StepId, type WizardState } from './state'
import { clearPhotos } from '../lib/photoStore'
import { forgetPhotoUrl, usePhotos } from '../lib/usePhotos'
import { logEvent } from '../lib/events'
import { samplePhotos } from '../lib/samplePhotos'
import { useDesktop } from '../lib/useMedia'
import type { EventStep } from '../shared/rules'
import type { BoardPhoto } from '../themes/types'
import { Adjust, Areas, Goals, Photos, Size, Template, goalList, withCrops, type StepProps } from './Steps'
import { Download } from './Download'
import { OptIn } from './OptIn'
import { Welcome } from './Welcome'
import { FitBoard } from '../BoardStage'
import { Shell } from '../ui/Shell'
import { PreviewDialog } from '../ui/PreviewDialog'
import { Eye } from '../ui/icons'
import { Button } from '../ui/Button'

/** Event logged when a step is entered (no personal data). */
function enteredEvent(step: StepId, path: 'goals' | 'photos_only' | null): EventStep | null {
  switch (step) {
    case 'areas': return 'path_chosen'
    case 'photos': return path === 'photos_only' ? 'path_chosen' : 'goals_done'
    case 'template': return 'photos_added'
    case 'size': return 'template_chosen'
    case 'adjust': return 'size_chosen'
    case 'optin': return 'optin_shown'
    default: return null
  }
}

const TITLES: Record<StepId, string> = {
  welcome: '', areas: 'Life areas', goals: 'Your goals', photos: 'Photos', template: 'Template',
  size: 'Size', adjust: 'Fine-tune', download: 'Download', optin: 'Reminders',
}
const NEXT_LABEL: Partial<Record<StepId, string>> = { template: 'Use this template', download: 'WhatsApp reminders (optional)' }
const HINT: Partial<Record<StepId, string>> = { areas: 'Pick at least one area', goals: 'Write a goal for each area', photos: 'Add at least one photo' }
/** Where the live board sits on phones (on desktop it is always in the side pane). */
const PHONE_STAGE: Partial<Record<StepId, string>> = { size: '40dvh', adjust: '46dvh', download: '44dvh' }

type View = (p: StepProps) => JSX.Element
const PREVIEW_STEPS: StepId[] = ['template', 'size', 'adjust']
const VIEWS: Partial<Record<StepId, View>> = { areas: Areas, goals: Goals, photos: Photos, template: Template, size: Size, adjust: Adjust, download: Download as View, optin: OptIn as View }

function useSamples() {
  const [p, setP] = useState<BoardPhoto[]>([])
  useEffect(() => {
    void samplePhotos().then(setP)
  }, [])
  return p
}

export function Wizard() {
  const [s, d] = useReducer(reducer, undefined, loadState)
  const [selected, setSelected] = useState<string | null>(null)
  const [mode, setMode] = useState<'reframe' | 'swap'>('reframe')
  const [previewing, setPreviewing] = useState(false)
  const desktop = useDesktop()
  const { photos } = usePhotos(s.photoIds)
  const samples = useSamples()

  // Saved immediately (the state is a few ids): a debounce loses the last change when the person navigates away.
  useEffect(() => {
    saveState(s)
  }, [s])

  // Keep the browser history in step with the wizard, so the Back button goes to the previous step.
  const fromPop = useRef(false)
  const prev = useRef<StepId>(s.step)
  useEffect(() => {
    if (prev.current === s.step) return
    prev.current = s.step
    setSelected(null)
    setMode('reframe')
    const ev = enteredEvent(s.step, s.path)
    if (ev) logEvent(ev)
    if (fromPop.current) fromPop.current = false
    else try { history.pushState({ mmvStep: s.step }, '') } catch { /* sandboxed frame */ }
  }, [s.step, s.path])
  useEffect(() => {
    logEvent('landing')
    try { history.replaceState({ mmvStep: s.step }, '') } catch { /* sandboxed frame */ }
    const onPop = (e: PopStateEvent) => {
      if (window.location.hash) return // moving to #privacy or #delete, not between wizard steps
      fromPop.current = true
      d({ type: 'goto', step: (e.state?.mmvStep as StepId | undefined) ?? 'welcome' })
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function startOver() {
    await clearPhotos()
    forgetPhotoUrl()
    setSelected(null)
    d({ type: 'reset' }) // keeps the saved-board key so a board saved online can still be deleted
  }

  if (s.step === 'welcome') return <Welcome d={d} />

  const order = stepsFor(s.path)
  const i = order.indexOf(s.step)
  const last = i === order.length - 1
  const View = VIEWS[s.step]!

  const board = (maxHeight: string) => (
    <FitBoard
      maxHeight={maxHeight}
      themeId={s.templateId}
      photos={photos.length ? withCrops(photos, s.crops) : samples}
      goals={goalList(s)}
      sizeKey={s.sizeKey}
      showText={s.path === 'goals'}
      adjust={s.step === 'adjust' ? { selectedId: selected, mode, onSelect: setSelected, onCrop: (id, crop) => d({ type: 'setCrop', id, crop }), onSwap: (a, b) => { d({ type: 'swapPhotos', a, b }); setSelected(null) } } : undefined}
    />
  )
  const phoneHeight = PHONE_STAGE[s.step]
  const stage = !desktop && phoneHeight ? board(phoneHeight) : undefined

  const ok = canProceed(s)
  const hint = !ok ? HINT[s.step] : undefined
  const dock = last ? null : (
    <div className="mx-auto flex max-w-xl items-center gap-3">
      {hint && <p className="flex-1 text-sm text-slate">{hint}</p>}
      {PREVIEW_STEPS.includes(s.step) && (
        <Button variant="secondary" data-testid="preview" className="shrink-0 gap-2 px-4" onClick={() => setPreviewing(true)}>
          <Eye width={20} height={20} /> Preview
        </Button>
      )}
      <Button data-testid="next" disabled={!ok} className={hint ? 'shrink-0' : 'flex-1'} onClick={() => d({ type: 'next' })}>
        {NEXT_LABEL[s.step] ?? 'Continue'}
      </Button>
    </div>
  )

  return (
    <Shell
      index={i}
      total={order.length}
      title={TITLES[s.step]}
      onBack={() => d({ type: 'back' })}
      onStartOver={startOver}
      pane={desktop ? board('calc(100dvh - 8rem)') : null}
      dock={dock}
    >
      <View s={s as WizardState} d={d} stage={stage} selected={selected} onSelect={setSelected} mode={mode} onMode={setMode} />
      {previewing && (
        <PreviewDialog onClose={() => setPreviewing(false)}>
          <FitBoard
            maxHeight="calc(100dvh - 11rem)"
            themeId={s.templateId}
            photos={photos.length ? withCrops(photos, s.crops) : samples}
            goals={goalList(s)}
            sizeKey={s.sizeKey}
            showText={s.path === 'goals'}
                />
        </PreviewDialog>
      )}
      <p className="pt-2 text-center text-xs text-slate">
        <a href="#privacy" className="inline-flex min-h-11 min-w-11 items-center justify-center underline underline-offset-2">Privacy</a>
      </p>
    </Shell>
  )
}
