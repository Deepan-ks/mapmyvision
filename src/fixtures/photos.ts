import type { BoardPhoto } from '../themes/types'

const SIZES: [number, number][] = [
  [4032, 3024], [900, 1600], [1600, 900], [1200, 1200], [1080, 1350],
  [1920, 1080], [800, 1200], [1500, 1000], [1000, 1500], [1280, 720],
  [720, 1280], [1400, 1400], [1600, 1200], [1200, 1600], [1800, 1200],
]

function canvasBlob(w: number, h: number, i: number): Promise<Blob> {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const hue = (i * 47) % 360
  const grad = g.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, `hsl(${hue},70%,60%)`)
  grad.addColorStop(1, `hsl(${(hue + 60) % 360},70%,35%)`)
  g.fillStyle = grad
  g.fillRect(0, 0, w, h)
  g.fillStyle = 'rgba(255,255,255,.85)'
  g.font = `bold ${Math.round(Math.min(w, h) / 3)}px sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(String(i + 1), w / 2, h / 2)
  return new Promise((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.8))
}

/** Generated fixture photos (mixed portrait and landscape; the first is 4032x3024). */
export async function makeFixturePhotos(count = 15): Promise<BoardPhoto[]> {
  const out: BoardPhoto[] = []
  for (let i = 0; i < count; i++) {
    const [w, h] = SIZES[i % SIZES.length]
    const blob = await canvasBlob(w, h, i)
    out.push({ id: `fx${i}`, url: URL.createObjectURL(blob), width: w, height: h })
  }
  return out
}
