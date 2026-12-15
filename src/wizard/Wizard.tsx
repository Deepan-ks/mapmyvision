import { useEffect, useReducer } from 'react'
import { canProceed, clearState, loadState, reducer, saveState, stepsFor, type StepId } from './state'
import { clearPhotos } from '../lib/photoStore'
import { Areas, Download, Goals, Photos, Size, Template, Welcome } from './Steps'

const VIEWS: Record<StepId, typeof Welcome> = { welcome: Welcome, areas: Areas, goals: Goals, photos: Photos, template: Template, size: Size, download: Download }

export function Wizard() {
  const [s, d] = useReducer(reducer, undefined, loadState)
  useEffect(() => {
    const t = setTimeout(() => saveState(s), 200)
    return () => clearTimeout(t)
  }, [s])

  const order = stepsFor(s.path)
  const i = order.indexOf(s.step)
  const View = VIEWS[s.step]
  const last = i === order.length - 1

  async function startOver() {
    await clearPhotos()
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
