import { useState } from 'react'
import { getApi } from '../api'
import { loadState, saveState } from '../wizard/state'
import { ApiError } from '../shared/rules'
import { Button } from '../ui/Button'
import { ChevronLeft, Check } from '../ui/icons'

export function Delete() {
  const [key, setKey] = useState(() => loadState().boardSecretKey)
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')

  function forget() {
    saveState({ ...loadState(), boardSecretKey: null })
    setKey(null)
  }

  async function run() {
    if (!key) return
    setState('busy')
    try {
      await getApi().deleteBoard(key)
      forget()
      setState('done')
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        forget() // already gone
        setState('done')
      } else setState('error')
    }
  }

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 pt-[max(env(safe-area-inset-top),1rem)]">
      <a href="#privacy" className="inline-flex min-h-11 items-center gap-1 font-semibold"><ChevronLeft width={20} height={20} /> Privacy</a>
      <h1 className="text-4xl font-semibold">Delete my data</h1>
      {state === 'done' ? (
        <p data-testid="delete-done" role="status" className="flex gap-2 text-ok">
          <Check className="shrink-0" />
          Deleted. Your saved board, goals, stored image and WhatsApp number are gone, and reminders have stopped.
        </p>
      ) : key ? (
        <>
          <p className="text-lg text-slate">This deletes the board you saved from this device: the stored image, your goals and your WhatsApp number. Reminders stop. It cannot be undone.</p>
          <Button variant="danger" data-testid="confirm-delete" className="w-full sm:w-auto" disabled={state === 'busy'} onClick={run}>
            {state === 'busy' ? 'Deleting…' : 'Delete everything I saved'}
          </Button>
          {state === 'error' && <p role="alert" className="text-sm font-medium text-danger">Deleting failed. Check your connection and try again.</p>}
        </>
      ) : (
        <p data-testid="nothing-saved" className="text-lg text-slate">Nothing is saved from this device. Your photos never leave your phone.</p>
      )}
    </main>
  )
}
