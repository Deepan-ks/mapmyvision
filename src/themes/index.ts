import { Bento } from './bento/Bento'
import { Editorial } from './editorial/Editorial'
import { FilmStrip } from './filmstrip/FilmStrip'
import type { ThemeDef } from './types'

export const THEMES: ThemeDef[] = [
  { id: 'bento', name: 'Bento Grid', Component: Bento },
  { id: 'editorial', name: 'Editorial Magazine', Component: Editorial },
  { id: 'filmstrip', name: 'Film Strip', Component: FilmStrip },
]

export const getTheme = (id: string): ThemeDef => THEMES.find((t) => t.id === id) ?? THEMES[0]
