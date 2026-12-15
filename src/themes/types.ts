import type { ComponentType } from 'react'
import type { BoardSize } from '../lib/sizes'
import type { Crop } from './crop'

export interface BoardPhoto {
  id: string
  url: string
  width: number
  height: number
  /** Where the photo sits inside its tile. Default: centred, no zoom. */
  crop?: Crop
}
export interface BoardGoal {
  area: string
  text: string
}
export interface ThemeProps {
  photos: BoardPhoto[]
  goals: BoardGoal[]
  size: BoardSize
  showText: boolean
  /** Hex colour for the one-colour template (ignored by the others). */
  accent?: string
}
export interface ThemeDef {
  id: string
  name: string
  Component: ComponentType<ThemeProps>
}
