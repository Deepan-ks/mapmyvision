import { useEffect, useReducer, useRef } from 'react'
import { canProceed, clearState, loadState, reducer, saveState, stepsFor, type StepId } from './state'
import { clearPhotos } from '../lib/photoStore'
import { forgetPhotoUrl } from '../lib/usePhotos'
import { logEvent } from '../lib/events'
import type { EventStep } from '../shared/rules'
import { Adjust, Areas, Goals, Photos, Size, Template, Welcome } from './Steps'
import { Download } from './Download'
import { OptIn } from './OptIn'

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

const VIEWS: Record<StepId, typeof Welcome> = { welcome: Welcome, areas: Areas, goals: Goals, photos: Photos, template: Template, size: Size, adjust: Adjust, download: Download, optin: OptIn }

export function Wizard() {
  const [s, d] = useReducer(reducer, undefined, loadState)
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
    const ev = enteredEvent(s.step, s.path)
    if (ev) logEvent(ev)
    if (fromPop.current) fromPop.current = false
    else try { history.pushState({ mmvStep: s.step }, '') } catch { /* sandboxed frame */ }
  }, [s.step])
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

  const order = stepsFor(s.path)
  const i = order.indexOf(s.step)
  const View = VIEWS[s.step]
  const last = i === order.length - 1

  async function startOver() {
    await clearPhotos()
    // keep the saved-board key so the person can still delete it from the Privacy page
    forgetPhotoUrl()
    clearState()
    d({ type: 'reset' })
  }

  return (
    <main className="mx-auto max-w-md p-4 pb-24">
      {s.step !== 'welcome' && (
        <div className="mb-4 flex items-center justify-between text-sm text-stone-500" data-testid="stepper">
          <span>Step {i + 1} of {order.length}</span>
          <button onClick={startOver} className="underline">Start over</button>
        </div>
      )}
      <View s={s} d={d} />
      <p className="mt-8 text-center text-xs text-stone-400"><a href="#privacy" className="underline">Privacy</a></p>
      {s.step !== 'welcome' && (
        <div className="fixed inset-x-0 bottom-0 flex gap-3 border-t bg-white p-3">
          <button onClick={() => d({ type: 'back' })} className="flex-1 rounded-xl border px-4 py-3 font-semibold">Back</button>
          {!last && (
            <button data-testid="next" disabled={!canProceed(s)} onClick={() => d({ type: 'next' })} className="flex-1 rounded-xl bg-stone-900 px-4 py-3 font-semibold text-white disabled:opacity-40">
              Next
            </button>
          )}
        </div>
      )}
    </main>
  )
}
