import type { BoardPhoto } from '../themes/types'

/** Abstract generated "photos" (sky, sea, dusk) for the welcome board and empty previews. Not user data. */
const PALETTES: [string, string, string][] = [
  ['#F6B38E', '#E5668B', '#4A3F8F'],
  ['#9AD1D4', '#3F88C5', '#10265C'],
  ['#FFE29A', '#F29E4C', '#A23B72'],
  ['#BFD8B8', '#5B9279', '#1D3B3A'],
  ['#E6C7F5', '#8F7CE6', '#27235C'],
  ['#FFD6C0', '#F08A6B', '#5B2A4A'],
  ['#CFE3FF', '#6E9BE8', '#23366B'],
  ['#F4E3A1', '#C9A227', '#4B3A12'],
]

function draw(w: number, h: number, i: number): Promise<Blob> {
  const [a, b, c] = PALETTES[i % PALETTES.length]
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  const g = cv.getContext('2d')!
  const sky = g.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, a)
  sky.addColorStop(0.55, b)
  sky.addColorStop(1, c)
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,255,255,.55)'
  g.beginPath()
  g.arc(w * (0.3 + ((i * 0.17) % 0.45)), h * 0.34, Math.min(w, h) * 0.13, 0, Math.PI * 2)
  g.fill()
  g.fillStyle = 'rgba(14,22,48,.35)'
  g.beginPath()
  g.moveTo(0, h)
  g.lineTo(0, h * 0.78)
  g.quadraticCurveTo(w * 0.35, h * (0.6 + (i % 3) * 0.05), w * 0.7, h * 0.8)
  g.quadraticCurveTo(w * 0.9, h * 0.86, w, h * 0.74)
  g.lineTo(w, h)
  g.closePath()
  g.fill()
  return new Promise((res) => cv.toBlob((x) => res(x!), 'image/jpeg', 0.82))
}

let cached: Promise<BoardPhoto[]> | null = null

export function samplePhotos(): Promise<BoardPhoto[]> {
  if (!cached) {
    cached = (async () => {
      const out: BoardPhoto[] = []
      for (let i = 0; i < 8; i++) {
        const portrait = i % 3 !== 1
        const [w, h] = portrait ? [600, 800] : [800, 600]
        out.push({ id: `sample${i}`, url: URL.createObjectURL(await draw(w, h, i)), width: w, height: h })
      }
      return out
    })()
  }
  return cached
}

export const SAMPLE_GOALS = [
  { area: 'Travel', text: 'See the northern lights' },
  { area: 'Health', text: 'Run my first 10K' },
  { area: 'Learning', text: 'Finish a pottery course' },
]
