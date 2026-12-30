/** The person's own religion. It never moves an axis: a believer can want a secular state, and someone without a religion a religious one. */
export const FAITHS = [
  { id: 'christian', name: 'Christianity' }, { id: 'muslim', name: 'Islam' }, { id: 'jewish', name: 'Judaism' },
  { id: 'hindu', name: 'Hinduism' }, { id: 'buddhist', name: 'Buddhism' }, { id: 'other', name: 'Another religion' },
  { id: 'none', name: 'No religion' },
] as const
export const FAITH_IDS: string[] = FAITHS.map((f) => f.id)
export const faithName = (id?: string) => FAITHS.find((f) => f.id === id)?.name

const T = (id: string, xs: number[]) => xs.map((n) => [`I${String(n).padStart(3, '0')}`, id])
/** Religious politics that belongs to one religion. Gandhian politics is left out: people of every faith took part. */
const OF: Record<string, string> = Object.fromEntries([
  ...T('christian', [91, 102, 113, 114, 115, 116, 117, 118, 119, 120, 137]), ...T('jewish', [129, 130, 131, 138]),
  ...T('muslim', [121, 122, 123, 124, 125, 126, 127, 128]), ...T('hindu', [132]), ...T('buddhist', [134, 135, 136]),
])
// voted for or followed by many people without a religion
const OPEN = new Set(['I113', 'I118', 'I132'])
export const fitsFaith = (ideology: string, faith?: string) => !faith || !OF[ideology] || OF[ideology] === faith || (faith === 'none' && OPEN.has(ideology))
