import type { CSSProperties, ReactNode } from 'react'
import type { Rect } from './layout'

/** A white paper mat drawn behind a photo, rotated about the same centre as the photo's tile. */
export function Mat({ rect, pad, rotate = 0, bg = '#fff', shadow, extra, children }: { rect: Rect; pad: number | [number, number, number, number]; rotate?: number; bg?: string; shadow?: string; extra?: CSSProperties; children?: ReactNode }) {
  const [t, r, b, l] = Array.isArray(pad) ? pad : [pad, pad, pad, pad]
  return (
    <div
      style={{
        position: 'absolute',
        left: rect.x - l,
        top: rect.y - t,
        width: rect.w + l + r,
        height: rect.h + t + b,
        background: bg,
        boxShadow: shadow,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
        // rotate about the photo's centre, not the mat's (they differ when the bottom margin is larger)
        transformOrigin: `${l + rect.w / 2}px ${t + rect.h / 2}px`,
        ...extra,
      }}
    >
      {children}
    </div>
  )
}

export function Tape({ u, rotate = -3, style }: { u: number; rotate?: number; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', width: 170 * u, height: 50 * u, background: 'rgba(255,214,102,.72)', transform: `rotate(${rotate}deg)`, ...style }} />
}
