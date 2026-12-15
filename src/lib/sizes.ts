export type BoardSizeKey = 'story' | 'square' | 'a4'

export interface BoardSize {
  key: BoardSizeKey
  label: string
  ratio: string
  width: number
  height: number
}

export const BOARD_SIZES: Record<BoardSizeKey, BoardSize> = {
  story: { key: 'story', label: 'Phone wallpaper', ratio: '9:16', width: 1080, height: 1920 },
  square: { key: 'square', label: 'Square post', ratio: '1:1', width: 1080, height: 1080 },
  a4: { key: 'a4', label: 'A4 print', ratio: 'A4', width: 2480, height: 3508 },
}

export const SIZE_KEYS = Object.keys(BOARD_SIZES) as BoardSizeKey[]

/** CSS scale that fits a full-size board into a container width. */
export function usePreviewScale(size: BoardSizeKey, containerWidth: number): number {
  if (containerWidth <= 0) return 0
  return containerWidth / BOARD_SIZES[size].width
}
