import { gridLayout, BOARD_YEAR } from '../layout'
import { PhotoTile, clamp3 } from '../common'
import type { ThemeProps } from '../types'

/** Pinterest "whole life" board: a clean grid where the first photos carry the person's goals as labels. */
export function LifeGrid({ photos, goals, size, showText }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 56 * u
  const gap = 16 * u
  const titleH = showText ? 150 * u : 0
  const area = { x: pad, y: pad + titleH, w: W - 2 * pad, h: H - 2 * pad - titleH }
  const rects = gridLayout(photos.length, area, gap)
  const shown = showText ? goals.slice(0, 3) : []

  return (
    <div data-board style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#FAFAF8', color: '#14172B', fontFamily: 'Inter, system-ui, sans-serif' }}>
      {showText && (
        <div style={{ position: 'absolute', left: pad, top: pad, height: titleH, display: 'flex', alignItems: 'center', fontSize: 78 * u, fontWeight: 700, letterSpacing: -2 * u }}>My whole life, {BOARD_YEAR}</div>
      )}
      {photos.map((p, i) => (
        <PhotoTile key={p.id} photo={p} rect={rects[i]} style={{ borderRadius: 22 * u }} />
      ))}
      {shown.map((g, i) => {
        const r = rects[i]
        if (!r) return null
        return (
          <div key={i} style={{ position: 'absolute', left: r.x, top: r.y + r.h * 0.55, width: r.w, height: r.h * 0.45, borderRadius: `0 0 ${22 * u}px ${22 * u}px`, background: 'linear-gradient(0deg,rgba(0,0,0,.62),rgba(0,0,0,0))', color: '#fff', boxSizing: 'border-box', padding: `0 ${26 * u}px ${22 * u}px`, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', pointerEvents: 'none', overflow: 'hidden' }}>
            <b style={{ fontSize: Math.min(44 * u, r.h * 0.12) }}>{g.area}</b>
            <span style={{ fontSize: Math.min(34 * u, r.h * 0.1), lineHeight: 1.2, ...clamp3, WebkitLineClamp: 2 }}>{g.text}</span>
          </div>
        )
      })}
    </div>
  )
}
