import { useState } from 'react'
import type { Action, WizardState } from './state'
import { boardMeta } from './Download'
import { getApi } from '../api'
import { logEvent } from '../lib/events'
import { CONSENT_TEXT } from '../lib/consent'
import { ApiError, normalizePhone } from '../shared/rules'
import { Button } from '../ui/Button'
import { Check } from '../ui/icons'

export function OptIn({ s, d }: { s: WizardState; d: (a: Action) => void; [k: string]: unknown }) {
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
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ok/10 text-ok"><Check /></span>
        <h2 className="text-3xl font-semibold">You are on the list</h2>
        <p className="text-slate">A confirmation will arrive on WhatsApp. You can stop it or delete your data any time.</p>
        <a href="#privacy" className="inline-flex min-h-11 items-center underline underline-offset-2">Privacy and delete my data</a>
      </div>
    )

  return (
    <>
      <div className="space-y-1.5">
        <h2 className="text-3xl font-semibold">Get reminders on WhatsApp</h2>
        <p className="text-slate">Optional. A nudge about the goals on your board. You can skip this.</p>
      </div>
      <label className="block">
        <span className="font-semibold">Mobile number</span>
        <div className="mt-1.5 flex gap-2">
          <span className="flex min-h-12 items-center rounded-control border border-mist bg-print px-4 text-slate">+91</span>
          <input data-testid="phone" inputMode="tel" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(e.target.value)} className="min-h-12 w-full rounded-control border border-mist bg-print px-4 text-lg placeholder:text-slate/70 focus:border-cobalt" placeholder="98765 43210" />
        </div>
      </label>
      <label className="flex items-start gap-3 text-sm">
        <input data-testid="consent" type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-6 w-6 shrink-0 accent-cobalt" />
        <span>
          {CONSENT_TEXT} <a href="#privacy" className="underline underline-offset-2">Privacy</a>
        </span>
      </label>
      {err && <p role="alert" className="text-sm font-medium text-danger">{err}</p>}
      <Button data-testid="optin-submit" className="w-full" disabled={!consent || !valid || state === 'busy'} onClick={submit}>
        {state === 'busy' ? 'Saving…' : 'Send me reminders'}
      </Button>
    </>
  )
}
