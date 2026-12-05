import THINKERS from '../data/thinkers.json'
import { IDEOLOGIES } from './scoring'
import { FIGURES } from './refs'

export interface Book { title: string; author: string; year: number | null; ideologies: string[]; figures: string[]; family: string }

/** "Title (Author, 1848)" / "Title (1848)" / "Title" */
function parse(s: string): { title: string; author: string; year: number | null } {
  const m = s.trim().match(/^(.*?)\s*\(([^()]*)\)\s*$/)
  if (!m) return { title: s.trim(), author: '', year: null }
  const inner = m[2].split(',').map((x) => x.trim())
  const y = inner.map((x) => x.match(/^(c\.\s*)?(\d{3,4})(–\d+)?$/)).find(Boolean)
  const author = inner.filter((x) => !/^(c\.\s*)?\d{3,4}/.test(x)).join(', ')
  return { title: m[1].trim(), author, year: y ? Number(y[2]) : null }
}

let cache: Book[] | null = null
export function allBooks(): Book[] {
  if (cache) return cache
  const by = new Map<string, Book>()
  const add = (raw: string, author: string, ideology?: string, figure?: string, family = '') => {
    for (const part of raw.split(';')) {
      if (!part.trim() || /programme|speeches|^party|^\w+ programme/i.test(part)) continue
      const b = parse(part)
      if (b.title.length < 3) continue
      const key = b.title.toLowerCase().replace(/^the /, '')
      const cur = by.get(key) ?? { ...b, author: b.author || author, ideologies: [], figures: [], family }
      if (!cur.year && b.year) cur.year = b.year
      if (!cur.author) cur.author = b.author || author
      if (ideology && !cur.ideologies.includes(ideology)) cur.ideologies.push(ideology)
      if (figure && !cur.figures.includes(figure)) cur.figures.push(figure)
      if (!cur.family) cur.family = family
      by.set(key, cur)
    }
  }
  const T = THINKERS as Record<string, { thinkers: string; texts: string }>
  for (const i of IDEOLOGIES) if (T[i.id]?.texts) add(T[i.id].texts, '', i.id, undefined, i.family)
  for (const f of FIGURES) if (f.src) add(f.src, f.name, undefined, f.id)
  cache = [...by.values()].sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999) || a.title.localeCompare(b.title))
  return cache
}
