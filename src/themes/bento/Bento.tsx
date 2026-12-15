import { gridLayout, BOARD_YEAR } from '../layout'
import { PhotoTile, clamp3 } from '../common'
import type { ThemeProps } from '../types'

export function Bento({ photos, goals, size, showText }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 56 * u
  const gap = 20 * u
  const shown = goals.slice(0, 3)
  let top = pad
  const header = showText ? 150 * u : 0
  const cards = showText && shown.length ? 260 * u + gap : 0
  top += header + cards
  const area = { x: pad, y: top, w: W - 2 * pad, h: H - top - pad }
  const rects = gridLayout(photos.length, area, gap)

  return (
    <div
      data-board
      style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: 'linear-gradient(160deg,#fdf2e9,#f6e3d4)', fontFamily: 'Inter, system-ui, sans-serif', color: '#3b2a20' }}
    >
      {showText && (
        <div style={{ position: 'absolute', left: pad, top: pad, width: W - 2 * pad, height: header, fontFamily: '"Playfair Display", serif', fontSize: 96 * u, fontWeight: 700, lineHeight: 1.1 }}>
          My {BOARD_YEAR} Vision
        </div>
      )}
      {showText && shown.length > 0 && (
        <div style={{ position: 'absolute', left: pad, top: pad + header, width: W - 2 * pad, height: 260 * u, display: 'flex', gap }}>
          {shown.map((g, i) => (
            <div key={i} style={{ flex: 1, minWidth: 0, background: '#fff', borderRadius: 32 * u, padding: 28 * u, boxSizing: 'border-box', overflow: 'hidden' }}>
              <div style={{ fontSize: 24 * u, letterSpacing: 2 * u, textTransform: 'uppercase', color: '#b4572a', fontWeight: 600 }}>{g.area}</div>
              <div style={{ marginTop: 10 * u, fontSize: 32 * u, lineHeight: 1.25, ...clamp3 }}>{g.text}</div>
            </div>
          ))}
        </div>
      )}
      {photos.map((p, i) => (
        <PhotoTile key={p.id} photo={p} rect={rects[i]} style={{ borderRadius: 32 * u }} />
      ))}
    </div>
  )
}
