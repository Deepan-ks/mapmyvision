import type { BoardSizeKey } from '../lib/sizes'
import type { Crop } from '../themes/crop'

export type Path = 'goals' | 'photos_only'
export type StepId = 'welcome' | 'areas' | 'goals' | 'photos' | 'template' | 'size' | 'adjust' | 'download' | 'optin'

export const AREAS = ['Career', 'Money', 'Health', 'Family', 'Learning', 'Travel', 'Home', 'Other'] as const
export const MAX_AREAS = 3
export const MAX_GOAL_LEN = 140

export interface WizardState {
  step: StepId
  path: Path | null
  areas: string[]
  goals: Record<string, string>
  photoIds: string[]
  templateId: string
  sizeKey: BoardSizeKey
  /** Secret link key of the board saved online (kept in this browser so it can be deleted later). */
  boardSecretKey: string | null
  /** Per-photo drag and zoom chosen in the Adjust step. */
  crops: Record<string, Crop>
  /** Colour of the One Colour template (a key of ACCENTS). */
  accent: string
}

export const initialState: WizardState = {
  step: 'welcome',
  path: null,
  areas: [],
  goals: {},
  photoIds: [],
  templateId: 'scrapbook',
  sizeKey: 'story',
  boardSecretKey: null,
  crops: {},
  accent: 'sage',
}

/** Step order for each path lives in one place. */
export const STEP_ORDER: Record<Path, StepId[]> = {
  goals: ['welcome', 'areas', 'goals', 'photos', 'template', 'size', 'adjust', 'download', 'optin'],
  photos_only: ['welcome', 'photos', 'template', 'size', 'adjust', 'download'],
}

export const stepsFor = (path: Path | null): StepId[] => (path ? STEP_ORDER[path] : ['welcome'])

export type Action =
  | { type: 'choosePath'; path: Path }
  | { type: 'next' }
  | { type: 'back' }
  | { type: 'goto'; step: StepId }
  | { type: 'toggleArea'; area: string }
  | { type: 'setGoal'; area: string; text: string }
  | { type: 'setPhotos'; ids: string[] }
  | { type: 'swapPhotos'; a: string; b: string }
  | { type: 'setTemplate'; id: string }
  | { type: 'setAccent'; key: string }
  | { type: 'setSize'; key: BoardSizeKey }
  | { type: 'setCrop'; id: string; crop: Crop }
  | { type: 'resetCrop'; id: string }
  | { type: 'setBoardKey'; key: string | null }
  | { type: 'reset' }
  | { type: 'hydrate'; state: WizardState }

export function reducer(s: WizardState, a: Action): WizardState {
  switch (a.type) {
    case 'choosePath': {
      const base = a.path === 'photos_only' ? { areas: [], goals: {} } : {}
      return { ...s, ...base, path: a.path, step: stepsFor(a.path)[1] }
    }
    case 'next':
    case 'back': {
      const order = stepsFor(s.path)
      const i = order.indexOf(s.step)
      const j = Math.min(order.length - 1, Math.max(0, i + (a.type === 'next' ? 1 : -1)))
      return { ...s, step: order[j] }
    }
    case 'goto':
      return stepsFor(s.path).includes(a.step) ? { ...s, step: a.step } : { ...s, step: 'welcome' }
    case 'toggleArea': {
      if (s.areas.includes(a.area)) {
        const goals = { ...s.goals }
        delete goals[a.area]
        return { ...s, areas: s.areas.filter((x) => x !== a.area), goals }
      }
      if (s.areas.length >= MAX_AREAS) return s
      return { ...s, areas: [...s.areas, a.area] }
    }
    case 'setGoal':
      return { ...s, goals: { ...s.goals, [a.area]: a.text.slice(0, MAX_GOAL_LEN) } }
    case 'setPhotos': {
      const crops = Object.fromEntries(Object.entries(s.crops).filter(([id]) => a.ids.includes(id)))
      return { ...s, photoIds: a.ids, crops }
    }
    case 'swapPhotos': {
      const i = s.photoIds.indexOf(a.a)
      const j = s.photoIds.indexOf(a.b)
      if (i < 0 || j < 0 || i === j) return s
      const photoIds = s.photoIds.slice()
      ;[photoIds[i], photoIds[j]] = [photoIds[j], photoIds[i]]
      return { ...s, photoIds }
    }
    case 'setCrop':
      return { ...s, crops: { ...s.crops, [a.id]: a.crop } }
    case 'resetCrop': {
      const crops = { ...s.crops }
      delete crops[a.id]
      return { ...s, crops }
    }
    case 'setAccent':
      return { ...s, accent: a.key }
    case 'setTemplate':
      return { ...s, templateId: a.id }
    case 'setSize':
      return { ...s, sizeKey: a.key }
    case 'setBoardKey':
      return { ...s, boardSecretKey: a.key }
    case 'reset':
      return { ...initialState, boardSecretKey: s.boardSecretKey }
    case 'hydrate':
      return a.state
  }
}

export const goalsValid = (s: WizardState) =>
  s.areas.length >= 1 && s.areas.every((a) => (s.goals[a] ?? '').trim().length >= 1)

export function canProceed(s: WizardState): boolean {
  switch (s.step) {
    case 'areas':
      return s.areas.length >= 1
    case 'goals':
      return goalsValid(s)
    case 'photos':
      return s.photoIds.length >= 1
    default:
      return true
  }
}

const KEY = 'mmv:state:v1'
export function loadState(): WizardState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialState
    return { ...initialState, ...(JSON.parse(raw) as Partial<WizardState>) }
  } catch {
    return initialState
  }
}
export const saveState = (s: WizardState) => localStorage.setItem(KEY, JSON.stringify(s))
export const clearState = () => localStorage.removeItem(KEY)
