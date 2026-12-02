import { inkFor } from './content'

export interface CardData {
  title: string
  subtitle: string
  colour: string
  lines: string[] // e.g. "Economy: 72% Planning"
  footer: string
}

/** Draws a 1080x1080 share card in the browser (no server needed on GitHub Pages). */
export function drawCard(d: CardData): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = 1080; c.height = 1080
  const g = c.getContext('2d')!
  g.fillStyle = '#111317'; g.fillRect(0, 0, 1080, 1080)
  g.fillStyle = d.colour; g.fillRect(0, 0, 1080, 300)
  if (d.colour.toUpperCase() === '#FFFFFF') { g.strokeStyle = '#999'; g.lineWidth = 4; g.strokeRect(2, 2, 1076, 296) }
  const ink = inkFor(d.colour)
  g.fillStyle = ink; g.font = '600 34px system-ui, sans-serif'
  g.fillText(d.subtitle, 70, 95)
  g.font = '800 76px system-ui, sans-serif'
  wrap(g, d.title, 70, 190, 940, 80, 2)
  g.fillStyle = '#e9eaee'; g.font = '500 38px system-ui, sans-serif'
  d.lines.slice(0, 10).forEach((l, i) => g.fillText(l, 70, 390 + i * 62))
  g.fillStyle = '#9aa0ab'; g.font = '500 30px system-ui, sans-serif'
  g.fillText(d.footer, 70, 1030)
  return c
}

function wrap(g: CanvasRenderingContext2D, text: string, x: number, y: number, w: number, lh: number, max: number) {
  const words = text.split(' ')
  let line = '', n = 0
  for (const word of words) {
    const t = line ? `${line} ${word}` : word
    if (g.measureText(t).width > w && line) {
      g.fillText(line, x, y + n * lh); n++; line = word
      if (n >= max) return
    } else line = t
  }
  g.fillText(line, x, y + n * lh)
}

export async function shareCard(d: CardData) {
  const c = drawCard(d)
  const blob: Blob | null = await new Promise((r) => c.toBlob(r, 'image/png'))
  if (!blob) return
  const file = new File([blob], 'my-ideology.png', { type: 'image/png' })
  const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean }
  if (nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: d.title, url: location.href })
      return
    } catch {
      /* fall through to download */
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob); a.download = 'my-ideology.png'; a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}
