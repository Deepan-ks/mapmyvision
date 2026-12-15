import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Close } from './icons'
import { Button } from './Button'

/** Full-screen look at the finished board, exactly as it will download (no editing handles). */
export function PreviewDialog({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  // Portalled to <body>: a transformed ancestor (the step animation) would otherwise trap `fixed` inside the page column.
  return createPortal(
    <div className="fixed inset-0 z-50 flex flex-col bg-ink/90 p-4 pt-[max(env(safe-area-inset-top),1rem)]" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Board preview" className="flex min-h-0 flex-1 flex-col items-center gap-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex w-full max-w-md items-center justify-between text-white">
          <p className="font-semibold">Preview</p>
          <Button autoFocus variant="secondary" data-testid="preview-close" className="min-h-10 gap-1.5 px-3 text-sm" onClick={onClose}>
            <Close width={18} height={18} /> Close
          </Button>
        </div>
        <div className="flex min-h-0 w-full max-w-md flex-1 items-center justify-center">{children}</div>
        <p className="pb-2 text-center text-sm text-white/70">This is how your image will look when you download it.</p>
      </div>
    </div>,
    document.body,
  )
}
