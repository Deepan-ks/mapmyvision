import { gridLayout, BOARD_YEAR } from '../layout'
import { PhotoTile, clamp3 } from '../common'
import type { ThemeProps } from '../types'

export function FilmStrip({ photos, goals, size, showText }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 72 * u
  const gap = 28 * u
  const head = showText ? 130 * u : 0
  const shown = goals.slice(0, 3)
  const foot = showText && shown.length ? 190 * u : 0
  const area = { x: pad, y: pad + head, w: W - 2 * pad, h: H - 2 * pad - head - foot }
  const rects = gridLayout(photos.length, area, gap)
  const holes = Math.floor((H - 2 * pad) / (60 * u))

  return (
    <div data-board style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#111', fontFamily: 'Inter, system-ui, sans-serif', color: '#f4f4f4' }}>
      {[pad / 2 - 8 * u, W - pad / 2 - 8 * u].map((x) =>
        Array.from({ length: holes }, (_, i) => (
          <div key={`${x}-${i}`} style={{ position: 'absolute', left: x, top: pad + i * 60 * u, width: 16 * u, height: 28 * u, borderRadius: 4 * u, background: '#2c2c2c' }} />
        )),
      )}
      {showText && (
        <div style={{ position: 'absolute', left: pad, top: pad - 10 * u, fontFamily: '"Playfair Display", serif', fontSize: 84 * u, fontWeight: 700 }}>
          {BOARD_YEAR} Reel
        </div>
      )}
      {photos.map((p, i) => (
        <div key={p.id}>
          <PhotoTile photo={p} rect={rects[i]} style={{ outline: `${6 * u}px solid #e8e0c8`, outlineOffset: -6 * u }} />
          <div style={{ position: 'absolute', left: rects[i].x + 12 * u, top: rects[i].y + 8 * u, fontSize: 22 * u, color: '#e8e0c8', fontWeight: 600, textShadow: '0 1px 3px #000' }}>{i + 1}</div>
        </div>
      ))}
      {showText && shown.length > 0 && (
        <div style={{ position: 'absolute', left: pad, top: H - pad - foot + 30 * u, width: W - 2 * pad, height: foot - 30 * u, display: 'flex', gap: 24 * u }}>
          {shown.map((g, i) => (
            <div key={i} style={{ flex: 1, minWidth: 0, fontSize: 28 * u, lineHeight: 1.25, ...clamp3 }}>
              <span style={{ color: '#e8e0c8', fontWeight: 600 }}>{g.area} — </span>
              {g.text}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
