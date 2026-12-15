import { gridLayout, BOARD_YEAR } from '../layout'
import { PhotoTile, clamp3 } from '../common'
import type { ThemeProps } from '../types'

export function Editorial({ photos, goals, size, showText }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 64 * u
  const gap = 16 * u
  const mast = 240 * u
  const shown = goals.slice(0, 3)
  const goalH = showText && shown.length ? 100 * u * shown.length + 40 * u : 0
  const top = pad + mast
  const avail = { x: pad, y: top, w: W - 2 * pad, h: H - top - pad - goalH }
  const hasStrip = photos.length > 1
  const heroH = hasStrip ? Math.floor(avail.h * 0.62) : avail.h
  const hero = { x: avail.x, y: avail.y, w: avail.w, h: heroH }
  const stripArea = { x: avail.x, y: avail.y + heroH + gap, w: avail.w, h: avail.h - heroH - gap }
  const strip = hasStrip ? gridLayout(photos.length - 1, stripArea, gap) : []
  const rects = photos.length ? [hero, ...strip] : []

  return (
    <div data-board style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#f5efe3', fontFamily: 'Inter, system-ui, sans-serif', color: '#1c1917' }}>
      <div style={{ position: 'absolute', left: pad, top: pad, width: W - 2 * pad, height: mast, borderBottom: `${4 * u}px solid #1c1917`, fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: 190 * u, lineHeight: 1, letterSpacing: -4 * u, display: 'flex', alignItems: 'flex-start' }}>
        MY {BOARD_YEAR}
      </div>
      {photos.map((p, i) => (
        <PhotoTile key={p.id} photo={p} rect={rects[i]} />
      ))}
      {showText && shown.length > 0 && (
        <div style={{ position: 'absolute', left: pad, top: H - pad - goalH + 40 * u, width: W - 2 * pad, height: goalH - 40 * u, overflow: 'hidden' }}>
          {shown.map((g, i) => (
            <div key={i} style={{ height: 100 * u, display: 'flex', gap: 24 * u, alignItems: 'center', overflow: 'hidden' }}>
              <span style={{ fontFamily: '"Playfair Display", serif', fontSize: 64 * u, fontWeight: 700 }}>{i + 1}</span>
              <span style={{ fontSize: 28 * u, lineHeight: 1.2, minWidth: 0, ...clamp3, WebkitLineClamp: 2 }}>
                <b>{g.area}.</b> {g.text}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
