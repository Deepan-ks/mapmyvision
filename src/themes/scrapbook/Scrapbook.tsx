import { gridLayout, inset, tiltFor, BOARD_YEAR } from '../layout'
import { PhotoTile } from '../common'
import { Mat, Tape } from '../frames'
import type { ThemeProps } from '../types'

const INK = '#3A2F22'

/** Pinterest "scrapbook / collage": tilted snapshots with tape on a paper background, goals on a note card. */
export function Scrapbook({ photos, goals, size, showText }: ThemeProps) {
  const { width: W, height: H } = size
  const u = W / 1080
  const pad = 64 * u
  const shown = showText ? goals.slice(0, 3) : []
  const titleH = 190 * u
  const noteH = shown.length ? (60 + shown.length * 78) * u : 0
  const top = pad + titleH
  const area = { x: pad, y: top, w: W - 2 * pad, h: H - top - pad - (noteH ? noteH + 40 * u : 0) }
  const cells = gridLayout(photos.length, area, 24 * u)

  return (
    <div data-board style={{ position: 'relative', width: W, height: H, overflow: 'hidden', background: '#E8DCC6', fontFamily: 'Caveat, cursive', color: INK }}>
      <div style={{ position: 'absolute', left: pad, top: pad - 10 * u, fontSize: 190 * u, lineHeight: 1, fontWeight: 700, transform: 'rotate(-3deg)', transformOrigin: 'left center' }}>
        my {BOARD_YEAR}
      </div>
      {photos.map((p, i) => {
        const r = inset(cells[i], 26 * u)
        const tilt = tiltFor(i, 4)
        return (
          <div key={p.id}>
            <Mat rect={r} pad={12 * u} rotate={tilt} shadow={`0 ${8 * u}px ${18 * u}px rgba(60,40,10,.28)`}>
              {i % 2 === 0 && <Tape u={u} rotate={-4 + i} style={{ left: '50%', top: -26 * u, marginLeft: -85 * u }} />}
            </Mat>
            <PhotoTile photo={p} rect={r} rotate={tilt} />
          </div>
        )
      })}
      {shown.length > 0 && (
        <div style={{ position: 'absolute', left: pad + 20 * u, top: H - pad - noteH, width: W - 2 * pad - 40 * u, height: noteH, background: '#FFFDF5', boxSizing: 'border-box', padding: `${22 * u}px ${40 * u}px`, boxShadow: `0 ${8 * u}px ${18 * u}px rgba(60,40,10,.28)`, transform: 'rotate(-1deg)', overflow: 'hidden' }}>
          <Tape u={u} rotate={2} style={{ left: '50%', top: -24 * u, marginLeft: -85 * u }} />
          {shown.map((g, i) => (
            <div key={i} style={{ height: 78 * u, display: 'flex', alignItems: 'center', borderBottom: i < shown.length - 1 ? `${2 * u}px solid #C9BBA0` : undefined, fontSize: 52 * u, fontWeight: 600, lineHeight: 1.05, overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
              {g.area}: {g.text}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
