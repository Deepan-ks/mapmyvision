import { useState, type ReactNode } from 'react'
import { ChevronLeft, Eye } from './icons'
import { Button, IconButton } from './Button'

interface ShellProps {
  index: number
  total: number
  title: string
  onBack: () => void
  onStartOver: () => void
  /** Shows the Preview button in the header when given. */
  onPreview?: () => void
  /** Desktop only: the live board. Pass null on phones so it is not in the page at all. */
  pane: ReactNode | null
  dock: ReactNode | null
  children: ReactNode
}

export function Shell({ index, total, title, onBack, onStartOver, onPreview, pane, dock, children }: ShellProps) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[minmax(420px,500px)_1fr]">
      <div className="flex min-h-dvh flex-col lg:h-dvh">
        <header className="sticky top-0 z-20 bg-lightbox/95 px-3 pt-[max(env(safe-area-inset-top),0.5rem)] backdrop-blur lg:static">
          <div className="flex h-12 items-center gap-1">
            <IconButton label="Back" onClick={onBack}>
              <ChevronLeft />
            </IconButton>
            <p className="flex-1 truncate font-semibold" data-testid="stepper">
              <span className="sr-only">Step {index + 1} of {total}: </span>
              {title}
            </p>
            {onPreview && (
              <Button variant="secondary" data-testid="preview" className="min-h-10 gap-1.5 px-3 text-sm" onClick={onPreview}>
                <Eye width={18} height={18} /> Preview
              </Button>
            )}
            <Button variant="quiet" className="min-h-11 px-3 text-sm" onClick={() => setConfirming(true)}>
              Start over
            </Button>
          </div>
          <div className="flex gap-1 px-2 pb-2" role="img" aria-label={`Step ${index + 1} of ${total}`}>
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${i <= index ? 'bg-cobalt' : 'bg-mist'}`} />
            ))}
          </div>
        </header>

        <main className={`flex-1 px-5 pt-4 lg:overflow-y-auto lg:px-8 lg:pb-8 ${dock ? 'pb-32' : 'pb-10'}`}>
          <div key={title} className="step-enter space-y-5">{children}</div>
        </main>

        {dock && (
          <div className="fixed inset-x-0 bottom-0 z-20 bg-print px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3 shadow-dock lg:static lg:px-8">
            {dock}
          </div>
        )}
      </div>

      {pane && (
        <aside className="hidden items-center justify-center bg-lightbox p-10 lg:flex lg:h-dvh lg:border-l lg:border-mist" aria-label="Live preview of your board">
          {pane}
        </aside>
      )}

      {confirming && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-4 sm:items-center" onClick={() => setConfirming(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="so-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm space-y-4 rounded-sheet bg-print p-6 shadow-print">
            <h2 id="so-title" className="text-2xl font-semibold">Start over?</h2>
            <p className="text-slate">This removes your photos and goals from this device. A board you already downloaded is not affected.</p>
            <div className="flex gap-3">
              <Button variant="secondary" className="flex-1" onClick={() => setConfirming(false)}>Keep editing</Button>
              <Button
                variant="danger"
                className="flex-1"
                onClick={() => {
                  setConfirming(false)
                  onStartOver()
                }}
              >
                Start over
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
