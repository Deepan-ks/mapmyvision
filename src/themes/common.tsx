import { createContext, useContext, useRef, useState, type CSSProperties } from 'react'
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
  /** 'reframe': dragging pans the photo. 'swap': dragging a photo onto another one swaps their places. */
  mode: 'reframe' | 'swap'
  onSwap: (a: string, b: string) => void
}
export const AdjustContext = createContext<AdjustContextValue | null>(null)

/**
 * Every theme must draw photos with PhotoTile: it applies each photo's crop (drag and zoom) and is what
 * the Adjust step makes draggable.
 */
export function PhotoTile({ photo, rect, style, rotate = 0, tint }: { photo: BoardPhoto; rect: Rect; style?: CSSProperties; rotate?: number; tint?: string }) {
  const ctx = useContext(AdjustContext)
  const crop = photo.crop ?? DEFAULT_CROP
  const g = cropGeometry(rect.w, rect.h, photo.width, photo.height, crop)
  const last = useRef<{ x: number; y: number } | null>(null)
  const selected = ctx?.selectedId === photo.id
  const dimmed = !!ctx?.selectedId && !selected
  const ring = Math.max(10, rect.w / 28)

  const swapMode = ctx?.mode === 'swap'
  const tileAt = (x: number, y: number) =>
    (document.elementFromPoint(x, y)?.closest('[data-tile]') as HTMLElement | null)?.dataset.photoId ?? null
  const [dragging, setDragging] = useState(false)

  const handlers = ctx
    ? {
        onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          last.current = { x: e.clientX, y: e.clientY }
          if (swapMode) setDragging(true)
          else ctx.onSelect(photo.id)
        },
        onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
          if (!last.current || swapMode || ctx.scale <= 0) return
          // The tile may be rotated: turn the finger movement back into the photo's own axes.
          const r = (-rotate * Math.PI) / 180
          const fx = e.clientX - last.current.x
          const fy = e.clientY - last.current.y
          const dx = (fx * Math.cos(r) - fy * Math.sin(r)) / ctx.scale
          const dy = (fx * Math.sin(r) + fy * Math.cos(r)) / ctx.scale
          last.current = { x: e.clientX, y: e.clientY }
          ctx.onCrop(photo.id, panCrop(crop, dx, dy, rect.w, rect.h, photo.width, photo.height))
        },
        onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => {
          last.current = null
          setDragging(false)
          if (!swapMode) return
          const target = tileAt(e.clientX, e.clientY)
          if (target && target !== photo.id) ctx.onSwap(photo.id, target) // dragged onto another photo
          else if (ctx.selectedId && ctx.selectedId !== photo.id) ctx.onSwap(ctx.selectedId, photo.id) // tap the second photo
          else ctx.onSelect(photo.id) // tap: pick the first photo
        },
        onPointerCancel: () => {
          last.current = null
          setDragging(false)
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
        cursor: ctx ? (swapMode ? 'move' : 'grab') : undefined,
        outline: selected ? `${ring}px solid #2433F0` : undefined,
        outlineOffset: selected ? -ring : undefined,
        boxShadow: selected ? `inset 0 0 0 ${ring * 1.6}px rgba(255,255,255,.9)` : undefined,
        filter: dimmed ? 'brightness(.6) saturate(.7)' : undefined,
        opacity: dragging ? 0.55 : undefined,
        transform: rotate ? `rotate(${rotate}deg)` : undefined,
        transition: ctx ? 'filter 160ms ease' : undefined,
        zIndex: selected ? 2 : undefined,
        ...style,
      }}
    >
      <img
        src={photo.url}
        alt=""
        draggable={false}
        style={{ position: 'absolute', left: g.left, top: g.top, width: g.w, height: g.h, maxWidth: 'none', display: 'block', pointerEvents: 'none', filter: tint ? 'grayscale(1) contrast(1.08) brightness(1.08)' : undefined }}
      />
      {/* A plain translucent layer, not a blend mode: blend modes are unreliable in the PNG export on Safari. */}
      {tint && <div style={{ position: 'absolute', inset: 0, background: tint, opacity: 0.48, pointerEvents: 'none' }} />}
    </div>
  )
}

export const clamp3: CSSProperties = {
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}
