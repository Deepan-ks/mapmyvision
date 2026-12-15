import { useEffect, useRef, useState } from 'react'
import { BOARD_SIZES, usePreviewScale, type BoardSizeKey } from './lib/sizes'
import { getTheme } from './themes'
import type { BoardGoal, BoardPhoto } from './themes/types'
import { AdjustContext, type AdjustContextValue } from './themes/common'

interface Props {
  themeId: string
  photos: BoardPhoto[]
  goals: BoardGoal[]
  sizeKey: BoardSizeKey
  showText: boolean
  accent?: string
}

export function Board({ themeId, photos, goals, sizeKey, showText, accent }: Props) {
  const { Component } = getTheme(themeId)
  return <Component photos={photos} goals={goals} size={BOARD_SIZES[sizeKey]} showText={showText} accent={accent} />
}

function useWidth(ref: React.RefObject<HTMLElement>) {
  const [w, setW] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    setW(el.clientWidth)
    return () => ro.disconnect()
  }, [ref])
  return w
}

/** Scaled visible preview of the same full-size component that export uses. */
export function BoardPreview({ adjust, ...props }: Props & { adjust?: Omit<AdjustContextValue, 'scale'> }) {
  const box = useRef<HTMLDivElement>(null)
  const width = useWidth(box)
  const scale = usePreviewScale(props.sizeKey, width)
  const s = BOARD_SIZES[props.sizeKey]
  return (
    <div ref={box} style={{ width: '100%' }}>
      <div style={{ width: s.width * scale, height: s.height * scale, overflow: 'hidden', borderRadius: 12, boxShadow: '0 8px 30px rgba(0,0,0,.15)' }}>
        <div style={{ width: s.width, height: s.height, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {adjust ? (
            <AdjustContext.Provider value={{ ...adjust, scale }}>
              <Board {...props} />
            </AdjustContext.Provider>
          ) : (
            <Board {...props} />
          )}
        </div>
      </div>
    </div>
  )
}

/** Hidden full-size copy used only for export. */
export function ExportNode({ nodeRef, ...props }: Props & { nodeRef: React.RefObject<HTMLDivElement> }) {
  return (
    <div style={{ position: 'fixed', left: -100000, top: 0, pointerEvents: 'none' }} aria-hidden>
      <div ref={nodeRef}>
        <Board {...props} />
      </div>
    </div>
  )
}

/** A board preview that never grows taller than `maxHeight` (a CSS length such as "46dvh"), centred. */
export function FitBoard({ maxHeight, ...props }: Props & { maxHeight: string; adjust?: Omit<AdjustContextValue, 'scale'> }) {
  const s = BOARD_SIZES[props.sizeKey]
  return (
    <div style={{ width: `min(100%, calc(${maxHeight} * ${s.width / s.height}))`, margin: '0 auto' }}>
      <BoardPreview {...props} />
    </div>
  )
}
