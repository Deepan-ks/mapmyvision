import { domToBlob } from 'modern-screenshot'
import { BOARD_SIZES, type BoardSizeKey } from './sizes'

async function decodeImages(node: HTMLElement) {
  const imgs = Array.from(node.querySelectorAll('img'))
  await Promise.all(imgs.map((i) => (i.decode ? i.decode().catch(() => undefined) : undefined)))
}

/** Render a full-size board node to a PNG of exactly the size's pixels (pixel ratio 1). */
export async function exportBoard(node: HTMLElement, sizeKey: BoardSizeKey): Promise<Blob> {
  const { width, height } = BOARD_SIZES[sizeKey]
  await document.fonts.ready
  await decodeImages(node)
  const opts = { width, height, scale: 1, type: 'image/png' as const }
  // Throwaway first render: works around Safari painting images late.
  await domToBlob(node, opts)
  const blob = await domToBlob(node, opts)
  if (!blob) throw new Error('Export failed')
  return blob
}

interface ClaudeHost {
  use?: (name: string) => Promise<{ save: (r: { filename: string; data: Blob }) => Promise<unknown> } | null>
}

/** Save a file. Inside a sandboxed host that offers the downloads capability, use it; otherwise a normal browser download. */
export async function downloadBlob(blob: Blob, filename: string): Promise<void> {
  const host = (window as unknown as { claude?: ClaudeHost }).claude
  if (host?.use) {
    try {
      const dl = await host.use('downloads')
      if (dl) {
        await dl.save({ filename, data: blob })
        return
      }
    } catch (e) {
      if ((e as { code?: string })?.code === 'declined') return
      throw e
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

export const exportFilename = (size: BoardSizeKey) => `mapmyvision-${size}.png`
