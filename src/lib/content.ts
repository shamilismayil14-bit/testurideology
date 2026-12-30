export const SITE_NAME = 'testurideology'

export const PERSPECTIVE =
  "Political and methodological biases are present in this test, and I must admit I am a Marxist-Leninist. I have tried to remain neutral where I could, but I couldn't fully, and centrists aren't neutral either. So when I had to choose a side, I chose the Marxist-Leninist one, but I tried to limit those decisions and still made liberal choices at times throughout this test. This test is not entirely my own work: I'm not able to code my own website or turn these calculations into results this polished. But the ideas behind them are mine. AI was used in making this."

export const FAMILIES: Record<string, { colour: string; ink: string; core: string }> = {
  Liberalism: { colour: '#F2C318', ink: '#1d1a10', core: 'Liberty and individual rights' },
  Conservatism: { colour: '#2E5AAC', ink: '#ffffff', core: 'Tradition and order' },
  Socialism: { colour: '#C1272D', ink: '#ffffff', core: 'Social ownership' },
  Anarchism: { colour: '#1A1A1A', ink: '#ffffff', core: 'Freedom from domination' },
  Fascism: { colour: '#7A4B2A', ink: '#ffffff', core: 'The nation reborn' },
  'Religious politics': { colour: '#FFFFFF', ink: '#1a1a1a', core: 'Divine order' },
}
export const FAMILY_ORDER = ['Liberalism', 'Conservatism', 'Socialism', 'Anarchism', 'Fascism', 'Religious politics']

/** Readable text colour for a hex background. */
export function inkFor(hex: string) {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
  return 0.299 * r + 0.587 * g + 0.114 * b > 150 ? '#1a1a1a' : '#ffffff'
}

export const ANSWERS = [
  { value: 2, label: 'Strongly agree' },
  { value: 1, label: 'Agree' },
  { value: 0, label: 'Neutral' },
  { value: -1, label: 'Disagree' },
  { value: -2, label: 'Strongly disagree' },
]

/** The Atlas is a claude.ai page. While it is private its link fails for visitors, so the site hides it; set to true once it is shared. */
export const ATLAS_PUBLIC: boolean = false
export const ATLAS_URL = 'https://claude.ai/artifact/BRD1of2XbzrnuWqYpaXRqM'

/** Colour used to tint a family's pages (white religious family gets a warm gold so the tint is visible). */
export function tintFor(family: string | undefined): { ['--tint']: string; ['--tint-ink']: string } | undefined {
  const f = family ? FAMILIES[family] : undefined
  if (!f) return undefined
  const c = f.colour.toUpperCase() === '#FFFFFF' ? '#B9A46A' : f.colour
  return { '--tint': c, '--tint-ink': inkFor(c) }
}

/** Tint from any colour (used to theme result pages in the ideology's own colour). */
export function tintColour(hex: string | undefined, family?: string) {
  if (!hex || hex.toUpperCase() === '#FFFFFF') return tintFor(family)
  return { '--tint': hex, '--tint-ink': inkFor(hex) }
}
