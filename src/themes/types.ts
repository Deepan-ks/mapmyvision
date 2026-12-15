import type { ComponentType } from 'react'
import type { BoardSize } from '../lib/sizes'

export interface BoardPhoto {
  id: string
  url: string
  width: number
  height: number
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
}
export interface ThemeDef {
  id: string
  name: string
  Component: ComponentType<ThemeProps>
}
