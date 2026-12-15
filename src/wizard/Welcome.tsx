import { useEffect, useState } from 'react'
import { BoardPreview } from '../BoardStage'
import { THEMES } from '../themes'
import { SAMPLE_GOALS, samplePhotos } from '../lib/samplePhotos'
import { useDesktop, useReducedMotion } from '../lib/useMedia'
import type { BoardPhoto } from '../themes/types'
import { Button } from '../ui/Button'
import type { Action } from './state'

/**
 * The one moving thing in the app: a sample board that steps through the three templates once, then holds.
 * All three boards stay mounted in one fixed-size frame and cross-fade by opacity, so nothing remounts,
 * re-decodes or shifts the layout (that caused a visible flicker).
 */
function HeroBoard() {
  const [photos, setPhotos] = useState<BoardPhoto[]>([])
  const [i, setI] = useState(0)
  const still = useReducedMotion()
  const desktop = useDesktop()
  useEffect(() => {
    void samplePhotos().then(setPhotos)
  }, [])
  useEffect(() => {
    if (still || !photos.length) return
    const timers = [1, 2].map((n) => window.setTimeout(() => setI(n), n * 3000))
    return () => timers.forEach(clearTimeout)
  }, [still, photos.length])
  const maxH = desktop ? '72dvh' : '44dvh'
  const ready = photos.length > 0
  return (
    <div style={{ width: `min(100%, calc(${maxH} * 0.5625))`, aspectRatio: '9 / 16', margin: '0 auto', position: 'relative' }}>
      {ready &&
        THEMES.map((theme, n) => (
          <div
            key={theme.id}
            role="img"
            aria-label={`Sample board in the ${theme.name} template`}
            aria-hidden={n !== i}
            style={{ position: 'absolute', inset: 0, opacity: n === i ? 1 : 0, transition: 'opacity 900ms ease-in-out', pointerEvents: 'none' }}
          >
            <BoardPreview themeId={theme.id} photos={photos.slice(0, theme.id === 'bento' ? 6 : 5)} goals={SAMPLE_GOALS} sizeKey="story" showText />
          </div>
        ))}
    </div>
  )
}

export function Welcome({ d }: { d: (a: Action) => void }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 pb-8 pt-[max(env(safe-area-inset-top),1.5rem)] lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
      <div className="order-1 pt-4 lg:order-2 lg:pt-0">
        <HeroBoard />
      </div>
      <div className="order-2 mt-8 space-y-6 lg:order-1 lg:mt-0">
        <div className="space-y-3">
          <h1 className="text-5xl font-semibold lg:text-6xl">Make your vision board.</h1>
          <p className="max-w-md text-lg text-slate">Pick your photos, add up to three goals, and download a wallpaper, a post or a print. Everything stays on your phone.</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button data-testid="path-goals" className="sm:flex-1" onClick={() => d({ type: 'choosePath', path: 'goals' })}>Start with my goals</Button>
          <Button data-testid="path-photos" variant="secondary" className="sm:flex-1" onClick={() => d({ type: 'choosePath', path: 'photos_only' })}>Just photos</Button>
        </div>
        <p className="text-sm text-slate">
          No account. <a href="#privacy" className="underline underline-offset-2">How we handle your data</a>
        </p>
      </div>
    </div>
  )
}
