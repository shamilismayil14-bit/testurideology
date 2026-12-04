// Pictures added by the site owner in src/photos/ (see the README there). Found at build time.
const figs = import.meta.glob('../photos/figures/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const parts = import.meta.glob('../photos/parties/*.{jpg,jpeg,png,webp,svg}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
// logos downloaded by scripts/fetch_logos.py: images/ + logos.json ("Party name (Country)" -> { file, id })
const fetched = import.meta.glob('../photos/parties/images/*.{jpg,jpeg,png,webp,svg,gif}', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const logoMaps = import.meta.glob('../photos/parties/logos.json', { eager: true, import: 'default' }) as Record<string, Record<string, { file: string; id: string }>>

const index = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k.split('/').pop()!.replace(/\.[a-z]+$/, ''), v]))

function fromLogosJson(): Record<string, string> {
  const map = Object.values(logoMaps)[0]
  if (!map) return {}
  const out: Record<string, string> = {}
  for (const { file, id } of Object.values(map)) {
    const url = fetched[`../photos/parties/${file}`]
    if (url) out[id] = url
  }
  return out
}

export const FIGURE_PHOTO: Record<string, string> = index(figs)
// a logo you upload yourself (src/photos/parties/<id>.png) wins over a downloaded one
export const PARTY_LOGO: Record<string, string> = { ...fromLogosJson(), ...index(parts) }
