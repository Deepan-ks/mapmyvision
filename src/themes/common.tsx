import { createContext, useContext, useRef, type CSSProperties } from 'react'
import type { BoardPhoto } from './types'
import type { Rect } from './layout'
import { cropGeometry, DEFAULT_CROP, panCrop, type Crop } from './crop'

/** Present only in the Adjust step's preview, never in the export copy. */
export interface AdjustContextValue {
  selectedId: string | null
  /** CSS scale of the preview, to turn finger movement into board pixels. */
  scale: number
  onSelect: (id: string) => void
  onCrop: (id: string, crop: Crop) => void
}
export const AdjustContext = createContext<AdjustContextValue | null>(null)

/**
 * Every theme must draw photos with PhotoTile: it applies each photo's crop (drag and zoom) and is what
 * the Adjust step makes draggable.
 */
export function PhotoTile({ photo, rect, style }: { photo: BoardPhoto; rect: Rect; style?: CSSProperties }) {
  const ctx = useContext(AdjustContext)
  const crop = photo.crop ?? DEFAULT_CROP
  const g = cropGeometry(rect.w, rect.h, photo.width, photo.height, crop)
  const last = useRef<{ x: number; y: number } | null>(null)
  const selected = ctx?.selectedId === photo.id
  const dimmed = !!ctx?.selectedId && !selected
  const ring = Math.max(10, rect.w / 28)

  const handlers = ctx
    ? {
        onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          last.current = { x: e.clientX, y: e.clientY }
          ctx.onSelect(photo.id)
        },
        onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
          if (!last.current || ctx.scale <= 0) return
          const dx = (e.clientX - last.current.x) / ctx.scale
          const dy = (e.clientY - last.current.y) / ctx.scale
          last.current = { x: e.clientX, y: e.clientY }
          ctx.onCrop(photo.id, panCrop(crop, dx, dy, rect.w, rect.h, photo.width, photo.height))
        },
        onPointerUp: () => {
          last.current = null
        },
        onPointerCancel: () => {
          last.current = null
        },
      }
    : {}

  return (
    <div
      data-tile
      data-photo-id={photo.id}
      data-crop-x={crop.x.toFixed(3)}
      data-crop-y={crop.y.toFixed(3)}
      data-crop-zoom={crop.zoom.toFixed(2)}
      {...handlers}
      style={{
        position: 'absolute',
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        overflow: 'hidden',
        touchAction: ctx ? 'none' : undefined,
        cursor: ctx ? 'grab' : undefined,
        outline: selected ? `${ring}px solid #2433F0` : undefined,
        outlineOffset: selected ? -ring : undefined,
        boxShadow: selected ? `inset 0 0 0 ${ring * 1.6}px rgba(255,255,255,.9)` : undefined,
        filter: dimmed ? 'brightness(.6) saturate(.7)' : undefined,
        transition: ctx ? 'filter 160ms ease' : undefined,
        zIndex: selected ? 2 : undefined,
        ...style,
      }}
    >
      <img
        src={photo.url}
        alt=""
        draggable={false}
        style={{ position: 'absolute', left: g.left, top: g.top, width: g.w, height: g.h, maxWidth: 'none', display: 'block', pointerEvents: 'none' }}
      />
    </div>
  )
}

export const clamp3: CSSProperties = {
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}
