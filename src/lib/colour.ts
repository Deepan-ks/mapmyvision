export const ACCENTS = {
  sage: { name: 'Sage', hex: '#5E7F63' },
  ocean: { name: 'Ocean', hex: '#2F6F9F' },
  rose: { name: 'Rose', hex: '#C0617A' },
  plum: { name: 'Plum', hex: '#7A55A0' },
  sand: { name: 'Sand', hex: '#B8935A' },
  slate: { name: 'Slate', hex: '#5B6677' },
} as const
export type AccentKey = keyof typeof ACCENTS
export const DEFAULT_ACCENT: AccentKey = 'sage'
export const accentHex = (key: string | undefined): string => (ACCENTS[key as AccentKey] ?? ACCENTS[DEFAULT_ACCENT]).hex

const parse = (hex: string): [number, number, number] => {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
/** Mix `hex` with another colour: t=0 is `hex`, t=1 is `to`. */
export function mix(hex: string, to: string, t: number): string {
  const a = parse(hex)
  const b = parse(to)
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join('')
}
