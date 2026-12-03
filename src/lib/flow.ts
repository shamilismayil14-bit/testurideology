import sorterData from '../data/sorter.json'
import { IDEOLOGY_BY_ID } from './scoring'

export interface SorterOption { label: string; to: string }
export interface SorterNode { q: string; help: string; options: SorterOption[] }
export interface ExtraOption { label: string; families?: string[]; mod?: string | Record<string, string> }
export interface Extra { id: string; q: string; help: string; families?: string[]; skip?: string[]; options: ExtraOption[] }
export interface Sorter { root: string; nodes: Record<string, SorterNode>; extras: Extra[] }

export const SORTER = sorterData as unknown as Sorter
export const isResult = (to: string) => /^I\d{3}$/.test(to)

/** A choice of -1 during the extras means "skip the rest". */
export const SKIP = -1

export interface FlowQuestion { id: string; question: string; help: string; options: string[]; stage: 'sorter' | 'extras'; extraIndex?: number; extraCount?: number }
export interface FlowState {
  question: FlowQuestion | null
  ideologyId: string | null
  family: string | null
  modifiers: string[]
  done: boolean
  path: string[]
}

/** The extras that apply to one ideology, with only the options that apply to its family. */
export function extrasFor(ideologyId: string): Extra[] {
  const fam = IDEOLOGY_BY_ID[ideologyId]?.family
  return SORTER.extras
    .filter((x) => (!x.families || x.families.includes(fam)) && !(x.skip ?? []).includes(ideologyId))
    .map((x) => ({ ...x, options: x.options.filter((o) => !o.families || o.families.includes(fam)) }))
}

function modWord(o: ExtraOption, family: string): string | null {
  if (!o.mod) return null
  return typeof o.mod === 'string' ? o.mod : o.mod[family] ?? null
}

/** Replay chosen option indexes through the sorter tree, then the extras. */
export function replay(choices: number[]): FlowState {
  let node = SORTER.root
  let ideologyId: string | null = null
  const modifiers: string[] = []
  const path: string[] = []
  let extras: Extra[] = []
  let xi = 0
  let done = false
  for (const c of choices) {
    if (done) break
    if (!ideologyId) {
      const opt = SORTER.nodes[node].options[c]
      if (!opt) break
      path.push(node)
      if (isResult(opt.to)) {
        ideologyId = opt.to
        extras = extrasFor(ideologyId)
        if (!extras.length) done = true
      } else node = opt.to
    } else {
      if (c === SKIP) { done = true; break }
      const o = extras[xi].options[c]
      const w = o && modWord(o, IDEOLOGY_BY_ID[ideologyId].family)
      if (w && !modifiers.includes(w)) modifiers.push(w)
      xi++
      if (xi >= extras.length) done = true
    }
  }
  const family = ideologyId ? IDEOLOGY_BY_ID[ideologyId].family : null
  let question: FlowQuestion | null = null
  if (!done) {
    if (ideologyId) {
      const x = extras[xi]
      question = { id: x.id, question: x.q, help: x.help, options: x.options.map((o) => o.label), stage: 'extras', extraIndex: xi, extraCount: extras.length }
    } else {
      const n = SORTER.nodes[node]
      question = { id: node, question: n.q, help: n.help, options: n.options.map((o) => o.label), stage: 'sorter' }
    }
  }
  return { question, ideologyId, family, modifiers, done, path }
}

/** "Eco-socialist Trotskyism": modifiers placed before the ideology name. */
export function withModifiers(name: string, mods: string[]) {
  if (!mods.length) return name
  const words = mods.map((m) => m.replace(/ /g, '-'))
  const t = `${words.join(', ')} ${name}`
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/** Find the shortest answer path to an ideology (used by tests and the library's "how to get here"). */
export function pathTo(ideologyId: string): { node: string; choice: number }[] | null {
  const queue: { node: string; steps: { node: string; choice: number }[] }[] = [{ node: SORTER.root, steps: [] }]
  const seen = new Set<string>()
  while (queue.length) {
    const { node, steps } = queue.shift()!
    if (seen.has(node)) continue
    seen.add(node)
    for (const [i, o] of SORTER.nodes[node].options.entries()) {
      const s = [...steps, { node, choice: i }]
      if (o.to === ideologyId) return s
      if (!isResult(o.to)) queue.push({ node: o.to, steps: s })
    }
  }
  return null
}
