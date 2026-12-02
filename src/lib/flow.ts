import flowsData from '../data/flows.json'
import type { Flows } from './types'

export const FLOWS = flowsData as unknown as Flows

export type IdeologyMode = 'short' | 'medium'
export interface FlowQuestion {
  kind: 'node' | 'modifier'
  code: string
  question: string
  options: string[]
  stage: 'family' | 'tree' | 'modifiers'
}
export interface FlowState {
  question: FlowQuestion | null
  family: string | null
  familyModifier: string | null
  ideologyId: string | null
  ideologyName: string | null
  modifiers: string[]
  done: boolean
}

/** Replay a list of chosen option indexes through the decision graphs (plan section 4, flows). */
export function replay(choices: number[], mode: IdeologyMode): FlowState {
  let stage: FlowQuestion['stage'] = 'family'
  let node = FLOWS.roots.family
  let family: string | null = null, familyModifier: string | null = null
  let ideologyId: string | null = null, ideologyName: string | null = null
  const modifiers: string[] = []
  let modIdx = 0
  let done = false
  for (const c of choices) {
    if (done) break
    if (stage === 'family' || stage === 'tree') {
      const opt = FLOWS.nodes[node].options[c]
      if (!opt) break
      if (opt.next) { node = opt.next; continue }
      if (stage === 'family') {
        family = opt.family!.family
        familyModifier = opt.family!.modifier ?? null
        if (mode === 'short') { done = true; break }
        stage = 'tree'
        node = opt.family!.start ? FLOWS.entries[family][opt.family!.start] : FLOWS.roots[family]
      } else {
        ideologyId = opt.result ?? null
        ideologyName = opt.resultName ?? null
        stage = 'modifiers'; modIdx = 0
        if (!(FLOWS.modifiers[family!]?.length)) done = true
      }
    } else {
      const mods = FLOWS.modifiers[family!]
      if (c === 0) modifiers.push(mods[modIdx].modifier)
      modIdx++
      if (modIdx >= mods.length) done = true
    }
  }
  let question: FlowQuestion | null = null
  if (!done) {
    if (stage === 'modifiers') {
      const m = FLOWS.modifiers[family!][modIdx]
      question = { kind: 'modifier', code: `M${modIdx + 1}`, question: m.question, options: ['Yes', 'No'], stage }
    } else {
      const n = FLOWS.nodes[node]
      question = { kind: 'node', code: n.code, question: n.question, options: n.options.map((o) => o.label), stage }
    }
  }
  return { question, family, familyModifier, ideologyId, ideologyName, modifiers, done }
}

/** "eco-socialist Trotskyism": modifiers placed before the ideology name. */
export function withModifiers(name: string, mods: string[]) {
  if (!mods.length) return name
  const words = mods.map((m) => m.replace(/ /g, '-'))
  const t = `${words.join(', ')} ${name}`
  return t.charAt(0).toUpperCase() + t.slice(1)
}
