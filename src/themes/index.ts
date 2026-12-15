import { Bento } from './bento/Bento'
import { Editorial } from './editorial/Editorial'
import { FilmStrip } from './filmstrip/FilmStrip'
import { Scrapbook } from './scrapbook/Scrapbook'
import { Quiet } from './quiet/Quiet'
import { Polaroid } from './polaroid/Polaroid'
import { LifeGrid } from './lifegrid/LifeGrid'
import { OneColour } from './onecolour/OneColour'
import type { ThemeDef } from './types'

export const THEMES: ThemeDef[] = [
  { id: 'scrapbook', name: 'Scrapbook', Component: Scrapbook },
  { id: 'polaroid', name: 'Polaroid Wall', Component: Polaroid },
  { id: 'onecolour', name: 'One Colour', Component: OneColour },
  { id: 'quiet', name: 'Quiet', Component: Quiet },
  { id: 'lifegrid', name: 'Whole-life Grid', Component: LifeGrid },
  { id: 'bento', name: 'Bento Grid', Component: Bento },
  { id: 'editorial', name: 'Editorial Magazine', Component: Editorial },
  { id: 'filmstrip', name: 'Film Strip', Component: FilmStrip },
]

export const getTheme = (id: string): ThemeDef => THEMES.find((t) => t.id === id) ?? THEMES[0]
