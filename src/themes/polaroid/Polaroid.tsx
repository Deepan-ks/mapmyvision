import { inset, tiltFor, uniformGrid } from '../layout'
import { PhotoTile, clamp3 } from '../common'
import { Mat } from '../frames'
import type { ThemeProps } from '../types'

/** Pinterest "polaroid wall": instant-photo frames, slightly tilted, goals handwritten as captions. */
export function Polaroid({ photos, goals, size, showText }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 60 * u
  const titleH = showText ? 170 * u : 0
  const area = { x: pad, y: pad + titleH, w: W - 2 * pad, h: H - 2 * pad - titleH }
  const cells = uniformGrid(photos.length, area, 8 * u, 0.84)

  return (
    <div data-board style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#CFC8BC', fontFamily: 'Caveat, cursive', color: '#2B2822' }}>
      {showText && (
        <div style={{ position: 'absolute', left: 0, top: pad - 10 * u, width: W, textAlign: 'center', fontSize: 130 * u, fontWeight: 700, lineHeight: 1.1 }}>things to come</div>
      )}
      {photos.map((p, i) => {
        const frame = inset(cells[i], 10 * u)
        const m = frame.w * 0.06
        const side = frame.w - 2 * m
        const photoRect = { x: frame.x + m, y: frame.y + m, w: side, h: side }
        const capH = frame.h - m - side
        const g = showText ? goals[i] : undefined
        const tilt = tiltFor(i, 4)
        return (
          <div key={p.id}>
            <Mat rect={photoRect} pad={[m, m, capH, m]} rotate={tilt} shadow={`0 ${10 * u}px ${22 * u}px rgba(30,25,20,.32)`}>
              {g && (
                <div style={{ position: 'absolute', left: m, right: m, top: m + side, height: capH, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontSize: Math.min(70 * u, capH * 0.42), fontWeight: 600, lineHeight: 1, overflow: 'hidden' }}>
                  <span style={{ ...clamp3, WebkitLineClamp: 2 }}>{g.text}</span>
                </div>
              )}
            </Mat>
            <PhotoTile photo={p} rect={photoRect} rotate={tilt} />
          </div>
        )
      })}
    </div>
  )
}
