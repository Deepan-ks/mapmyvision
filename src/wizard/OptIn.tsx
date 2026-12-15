import { useState } from 'react'
import type { Action, WizardState } from './state'
import { boardMeta } from './Download'
import { getApi } from '../api'
import { logEvent } from '../lib/events'
import { CONSENT_TEXT } from '../lib/consent'
import { ApiError, normalizePhone } from '../shared/rules'

export function OptIn({ s, d }: { s: WizardState; d: (a: Action) => void }) {
  const [phone, setPhone] = useState('')
  const [consent, setConsent] = useState(false)
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [err, setErr] = useState('')

  const valid = normalizePhone(phone) !== null

  async function submit() {
    if (!consent) return
    const e164 = normalizePhone(phone)
    if (!e164) {
      setErr('Enter a valid mobile number.')
      return
    }
    setState('busy')
    setErr('')
    try {
      const api = getApi()
      let key = s.boardSecretKey
      if (!key) {
        // The board is created without an image: only the goals and the number are kept.
        key = (await api.saveBoard(boardMeta(s))).secretKey
        d({ type: 'setBoardKey', key })
      }
      await api.optIn({ boardSecretKey: key, phone: e164, consent: true })
      logEvent('optin_done')
      setState('done')
    } catch (e) {
      setState('idle')
      setErr(e instanceof ApiError && e.status === 400 ? 'Please check the number and try again.' : 'Something went wrong. Please try again.')
    }
  }

  if (state === 'done')
    return (
      <div className="space-y-3" data-testid="optin-done">
        <h2 className="text-xl font-bold">You are in</h2>
        <p className="text-stone-600">We will send a confirmation on WhatsApp. You can stop or delete your data any time from the Privacy page.</p>
        <a href="#privacy" className="underline">Privacy and delete my data</a>
      </div>
    )

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">Want reminders on WhatsApp? (optional)</h2>
      <p className="text-stone-600">Get a nudge about the goals on your board. You can skip this.</p>
      <label className="block">
        <span className="text-sm font-semibold">Mobile number</span>
        <div className="mt-1 flex gap-2">
          <span className="rounded-lg border bg-stone-100 p-3">+91</span>
          <input data-testid="phone" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-lg border p-3" placeholder="98765 43210" />
        </div>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input data-testid="consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 h-5 w-5" />
        <span>
          {CONSENT_TEXT} <a href="#privacy" className="underline">Privacy</a>
        </span>
      </label>
      {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
      <button data-testid="optin-submit" disabled={!consent || !valid || state === 'busy'} onClick={submit} className="w-full rounded-xl bg-stone-900 px-4 py-3 font-semibold text-white disabled:opacity-40">
        {state === 'busy' ? 'Saving…' : 'Send me reminders'}
      </button>
    </div>
  )
}
