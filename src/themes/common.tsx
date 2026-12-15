import type { CSSProperties } from 'react'
import type { BoardPhoto } from './types'
import type { Rect } from './layout'

export function PhotoTile({ photo, rect, style }: { photo: BoardPhoto; rect: Rect; style?: CSSProperties }) {
  return (
    <img
      src={photo.url}
      alt=""
      data-tile
      style={{
        position: 'absolute',
        left: rect.x,
        top: rect.y,
        width: rect.w,
        height: rect.h,
        objectFit: 'cover',
        display: 'block',
        ...style,
      }}
    />
  )
}

export const clamp3: CSSProperties = {
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
}
