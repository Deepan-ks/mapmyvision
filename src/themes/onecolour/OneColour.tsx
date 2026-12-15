import { gridLayout, BOARD_YEAR } from '../layout'
import { PhotoTile, clamp3 } from '../common'
import { mix } from '../../lib/colour'
import type { ThemeProps } from '../types'

/** Pinterest "one colour board": every photo is tinted to the chosen colour, text is the same colour family. */
export function OneColour({ photos, goals, size, showText, accent = '#5E7F63' }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 70 * u
  const gap = 18 * u
  const bg = mix(accent, '#000000', 0.66)
  const ink = mix(accent, '#ffffff', 0.88)
  const soft = mix(accent, '#ffffff', 0.62)
  const shown = showText ? goals.slice(0, 3) : []
  const headH = (showText ? 300 : 190) * u
  const listH = shown.length ? shown.length * 96 * u + 30 * u : 0
  const area = { x: pad, y: pad + headH, w: W - 2 * pad, h: H - 2 * pad - headH - listH }
  const hasStrip = photos.length > 1
  const heroH = hasStrip ? Math.floor(area.h * 0.58) : area.h
  const strip = hasStrip ? gridLayout(photos.length - 1, { x: area.x, y: area.y + heroH + gap, w: area.w, h: area.h - heroH - gap }, gap) : []
  const rects = photos.length ? [{ x: area.x, y: area.y, w: area.w, h: heroH }, ...strip] : []

  return (
    <div data-board style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: bg, color: ink, fontFamily: '"Bricolage Grotesque Variable", "Bricolage Grotesque", Inter, system-ui, sans-serif' }}>
      <div style={{ position: 'absolute', left: pad, top: pad, width: W - 2 * pad, height: headH, fontSize: 140 * u, fontWeight: 700, lineHeight: 0.98, letterSpacing: -5 * u, overflow: 'hidden' }}>
        {showText ? 'Make ' : 'My '}
        {BOARD_YEAR}
        {showText ? ' mine.' : ''}
      </div>
      {photos.map((p, i) => (
        <PhotoTile key={p.id} photo={p} rect={rects[i]} tint={accent} style={{ borderRadius: 34 * u }} />
      ))}
      {shown.length > 0 && (
        <div style={{ position: 'absolute', left: pad, top: H - pad - listH + 30 * u, width: W - 2 * pad, height: listH - 30 * u, overflow: 'hidden' }}>
          {shown.map((g, i) => (
            <div key={i} style={{ height: 96 * u, display: 'flex', alignItems: 'center', gap: 30 * u, borderTop: `${2 * u}px solid ${mix(accent, '#ffffff', 0.25)}`, overflow: 'hidden' }}>
              <b style={{ width: 200 * u, flex: 'none', fontSize: 34 * u, color: soft }}>{g.area}</b>
              <span style={{ minWidth: 0, fontSize: 34 * u, lineHeight: 1.2, ...clamp3, WebkitLineClamp: 2 }}>{g.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
