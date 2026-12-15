import { gridLayout, BOARD_YEAR } from '../layout'
import { PhotoTile, clamp3 } from '../common'
import type { ThemeProps } from '../types'

/** Pinterest "neutral minimal": warm off-white, one hero photo, quiet serif year, goals as a thin ruled list. */
export function Quiet({ photos, goals, size, showText }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 90 * u
  const gap = 18 * u
  const shown = showText ? goals.slice(0, 3) : []
  const headH = 150 * u
  const listH = shown.length ? shown.length * 92 * u + 30 * u : 0
  const area = { x: pad, y: pad + headH + 24 * u, w: W - 2 * pad, h: H - 2 * pad - headH - 24 * u - listH }
  const hasStrip = photos.length > 1
  const heroH = hasStrip ? Math.floor(area.h * 0.66) : area.h
  const hero = { x: area.x, y: area.y, w: area.w, h: heroH }
  const strip = hasStrip ? gridLayout(photos.length - 1, { x: area.x, y: area.y + heroH + gap, w: area.w, h: area.h - heroH - gap }, gap) : []
  const rects = photos.length ? [hero, ...strip] : []

  return (
    <div data-board style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#F2EEE7', color: '#2B2822', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ position: 'absolute', left: pad, top: pad, width: W - 2 * pad, height: headH, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <span style={{ fontFamily: '"Instrument Serif", serif', fontSize: 170 * u, lineHeight: 1 }}>{BOARD_YEAR}</span>
        <span style={{ fontSize: 30 * u, color: '#8A8376' }}>vision</span>
      </div>
      {photos.map((p, i) => (
        <PhotoTile key={p.id} photo={p} rect={rects[i]} style={{ borderRadius: 4 * u }} />
      ))}
      {shown.length > 0 && (
        <div style={{ position: 'absolute', left: pad, top: H - pad - listH + 30 * u, width: W - 2 * pad, height: listH - 30 * u, overflow: 'hidden' }}>
          {shown.map((g, i) => (
            <div key={i} style={{ height: 92 * u, display: 'flex', alignItems: 'center', gap: 36 * u, borderTop: `${2 * u}px solid #CFC8BB`, fontSize: 32 * u, color: '#4A453D', overflow: 'hidden' }}>
              <span style={{ width: 190 * u, flex: 'none', color: '#8A8376' }}>{g.area}</span>
              <span style={{ minWidth: 0, lineHeight: 1.2, ...clamp3, WebkitLineClamp: 2 }}>{g.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
