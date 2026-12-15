import { useState } from 'react'
import { getApi } from '../api'
import { loadState, saveState } from '../wizard/state'
import { ApiError } from '../shared/rules'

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
    <main className="mx-auto max-w-md space-y-4 p-4">
      <a href="#privacy" className="text-sm underline">← Privacy</a>
      <h1 className="text-2xl font-bold" style={{ fontFamily: '"Playfair Display", serif' }}>Delete my data</h1>
      {state === 'done' ? (
        <p data-testid="delete-done" role="status" className="text-green-700">Done. Your saved board, goals, stored image and WhatsApp number have been deleted.</p>
      ) : key ? (
        <>
          <p>This deletes the board you saved from this device: the stored image, your goals and your WhatsApp number. Reminders stop. It cannot be undone.</p>
          <button data-testid="confirm-delete" disabled={state === 'busy'} onClick={run} className="w-full rounded-xl bg-red-700 px-4 py-3 font-semibold text-white disabled:opacity-50">
            {state === 'busy' ? 'Deleting…' : 'Delete everything I saved'}
          </button>
          {state === 'error' && <p role="alert" className="text-sm text-red-700">Could not delete right now. Please try again.</p>}
        </>
      ) : (
        <p data-testid="nothing-saved">Nothing is saved from this device. Your photos never leave your phone.</p>
      )}
    </main>
  )
}
