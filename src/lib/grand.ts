import { store, linked } from './codec'

/** The grand test: the ideology test, then the long axes test, then the foreign policy test, one after another. */
export type GrandStage = 'ideology' | 'axes' | 'foreign'
export interface Grand { stage: GrandStage; i?: string; mods?: string[]; a?: string; f?: string }

const KEY = 'tui.grand'
export const GRAND_STAGES: { id: GrandStage; name: string; to: string }[] = [
  { id: 'ideology', name: 'Ideology test', to: '/test/ideology' },
  { id: 'axes', name: 'Long axes test', to: '/test/axes/long' },
  { id: 'foreign', name: 'Foreign policy test', to: '/test/foreign' },
]

export const grand = {
  get: () => store.get<Grand>(KEY),
  /** true while the grand test is running and this test is its current part */
  on: (stage: GrandStage) => store.get<Grand>(KEY)?.stage === stage,
  start() {
    // a fresh run: forget unfinished progress in the three tests so each starts at question 1
    for (const k of ['tui.sorter', 'tui.axes.long', 'tui.foreign']) store.del(k)
    store.set(KEY, { stage: 'ideology' } satisfies Grand)
  },
  stop: () => store.del(KEY),
  /** record this part's result and return where to go next */
  done(patch: Omit<Partial<Grand>, 'stage'>): string {
    const g = { ...(store.get<Grand>(KEY) ?? { stage: 'ideology' }), ...patch } as Grand
    const k = GRAND_STAGES.findIndex((s) => s.id === g.stage)
    if (k < GRAND_STAGES.length - 1) {
      store.set(KEY, { ...g, stage: GRAND_STAGES[k + 1].id })
      return GRAND_STAGES[k + 1].to
    }
    store.del(KEY)
    const q = new URLSearchParams()
    if (g.i) q.set('i', g.i)
    if (g.mods?.length) q.set('mods', g.mods.join('|'))
    if (g.a) q.set('a', g.a)
    if (g.f) q.set('f', g.f)
    const url = `/result/grand?${q}`
    linked.set('tui.lastGrand', { url })
    return url
  },
}
