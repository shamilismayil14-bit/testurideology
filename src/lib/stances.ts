import data from '../data/stances.json'
import type { AnswerSet, Known } from './types'

/** A side in a conflict or an issue. `flag` is an ISO code, `stripes` a simple drawn flag for states that have none here. */
export interface Side { name: string; flag?: string; stripes?: string[]; c: string }
export type StanceSet = 'issue' | 'now' | 'past'
export interface Topic {
  id: string; set: StanceSet; name: string; a: Side; b: Side; weight: number
  /** an issue that is also a test statement: the slider answers it, so the test does not ask it again */
  statement?: string; dir?: 1 | -1
  help?: string
}
const RED = '#C1272D', GREEN = '#1E7A4C', BLUE = '#2E5AAC', GOLD = '#B07A00', DARK = '#3B3F46', PURPLE = '#6B3FA0', TEAL = '#1F7A72'
const issue = (id: string, name: string, a: string, b: string, ca: string, cb: string, statement?: string, dir?: 1 | -1, help?: string): Topic =>
  ({ id, set: 'issue', name, a: { name: a, c: ca }, b: { name: b, c: cb }, weight: 0.5, statement, dir, help })

export const TOPICS: Topic[] = [
  issue('abo', 'Abortion', 'Legal', 'Banned', PURPLE, GOLD, '4.5', 1),
  issue('mar', 'Same-sex marriage', 'Equal marriage', 'Only a man and a woman', PURPLE, BLUE, '4.1', 1),
  issue('tra', 'Trans people', 'Recognise their gender', 'Go by sex at birth', TEAL, BLUE, '4.3', -1),
  issue('gen', 'Gender identity', 'More than two genders', 'Only two genders', TEAL, GOLD),
  issue('gun', 'Guns', 'Strict control', 'A right to own them', BLUE, '#7A4B2A'),
  issue('dea', 'Death penalty', 'Abolish it', 'Keep it', GREEN, DARK, '25.2', -1),
  issue('dru', 'Drugs', 'Legal for adults', 'Strict ban', GREEN, DARK, '5.1', 1),
  issue('die', 'Assisted dying', 'A personal choice', 'Never allowed', TEAL, GOLD, '5.11', 1),

  { id: 'pal', set: 'now', name: 'Israel and Palestine', a: { name: 'Palestine', flag: 'ps', c: GREEN }, b: { name: 'Israel', flag: 'il', c: BLUE }, weight: 0.5 },
  { id: 'ukr', set: 'now', name: 'Russia and Ukraine', a: { name: 'Ukraine', flag: 'ua', c: GOLD }, b: { name: 'Russia', flag: 'ru', c: RED }, weight: 0.5 },
  { id: 'irn', set: 'now', name: 'The war with Iran', a: { name: 'Iran', flag: 'ir', c: GREEN }, b: { name: 'US and Israel', flag: 'us', c: BLUE }, weight: 0.5 },
  { id: 'cub', set: 'now', name: 'The embargo on Cuba', a: { name: 'Cuba', flag: 'cu', c: RED }, b: { name: 'United States', flag: 'us', c: BLUE }, weight: 0.5 },
  { id: 'twn', set: 'now', name: 'China and Taiwan', a: { name: 'China', flag: 'cn', c: RED }, b: { name: 'Taiwan', flag: 'tw', c: BLUE }, weight: 0.5 },
  { id: 'kor', set: 'now', name: 'North and South Korea', a: { name: 'North Korea', flag: 'kp', c: RED }, b: { name: 'South Korea', flag: 'kr', c: BLUE }, weight: 0.5 },
  { id: 'krb', set: 'now', name: 'Armenia and Azerbaijan', a: { name: 'Armenia', flag: 'am', c: '#C96A00' }, b: { name: 'Azerbaijan', flag: 'az', c: TEAL }, weight: 0.5 },
  { id: 'ksh', set: 'now', name: 'India and Pakistan', a: { name: 'India', flag: 'in', c: '#C96A00' }, b: { name: 'Pakistan', flag: 'pk', c: GREEN }, weight: 0.5 },

  { id: 'fre', set: 'past', name: 'French Revolution', a: { name: 'Revolution', flag: 'fr', c: RED }, b: { name: 'Monarchy', stripes: ['#fff', '#D9B44A', '#fff'], c: BLUE }, weight: 0.25 },
  { id: 'usc', set: 'past', name: 'American Civil War', a: { name: 'Union', flag: 'us', c: BLUE }, b: { name: 'Confederacy', stripes: ['#B22234', '#fff', '#B22234'], c: DARK }, weight: 0.25 },
  { id: 'rus', set: 'past', name: 'Russian Civil War', a: { name: 'Reds', stripes: ['#C1272D'], c: RED }, b: { name: 'Whites', flag: 'ru', c: BLUE }, weight: 0.25 },
  { id: 'spa', set: 'past', name: 'Spanish Civil War', a: { name: 'Republic', stripes: ['#AA151B', '#F1BF00', '#5B2C83'], c: PURPLE }, b: { name: 'Nationalists', stripes: ['#AA151B', '#F1BF00', '#AA151B'], c: GOLD }, weight: 0.25 },
  { id: 'ww2', set: 'past', name: 'Second World War', a: { name: 'Allies', flag: 'gb', c: BLUE }, b: { name: 'Axis', stripes: ['#111', '#fff', '#C1272D'], c: DARK }, weight: 0.25 },
  { id: 'chn', set: 'past', name: 'Chinese Civil War', a: { name: 'Communists', flag: 'cn', c: RED }, b: { name: 'Nationalists', flag: 'tw', c: BLUE }, weight: 0.25 },
  { id: 'vie', set: 'past', name: 'Vietnam War', a: { name: 'North Vietnam', flag: 'vn', c: RED }, b: { name: 'South Vietnam and US', stripes: ['#F1BF00', '#C1272D', '#F1BF00'], c: GOLD }, weight: 0.25 },
  { id: 'cld', set: 'past', name: 'Cold War', a: { name: 'Soviet Union', stripes: ['#C1272D'], c: RED }, b: { name: 'United States', flag: 'us', c: BLUE }, weight: 0.25 },
]
export const TOPIC_BY_ID: Record<string, Topic> = Object.fromEntries(TOPICS.map((t) => [t.id, t]))
export const topicsOf = (set: StanceSet) => TOPICS.filter((t) => t.set === set)

const D = data as unknown as Record<string, string> & { order: string[] }
/** Sides kept outside the statements, in the fixed order used in links. Only add at the end. */
export const POS_IDS = D.order

/** A person's side on a topic (-2..2, + = the first side), wherever it is stored. */
export function sideOf(a: AnswerSet, t: Topic): number | undefined {
  if (!t.statement) return a.pos?.[t.id]
  const v = a.statements[t.statement]
  return v === undefined ? undefined : v * t.dir! || 0
}
export function setSide(a: AnswerSet, t: Topic, v: number | undefined): AnswerSet {
  if (t.statement) {
    const s = { ...a.statements }
    if (v === undefined) delete s[t.statement]; else s[t.statement] = v * t.dir! || 0
    return { ...a, statements: s }
  }
  const pos = { ...a.pos }
  if (v === undefined) delete pos[t.id]; else pos[t.id] = v
  return { ...a, pos: Object.keys(pos).length ? pos : undefined }
}

/** Sides of an entry on the site. 0-4 = known; a-e = estimated from the ideology it is closest to. */
export function knownOf(key: string, weight: number): Known | undefined {
  const s = D[key]
  if (!s) return undefined
  const v: Known['v'] = {}, est: Known['est'] = {}
  POS_IDS.forEach((id, i) => {
    const c = s[i]
    if (c === '_' || c === undefined) return
    const e = 'abcde'.indexOf(c)
    v[id] = (e >= 0 ? e : Number(c)) - 2
    if (e >= 0) est[id] = true
  })
  return { v, est, weight }
}

/** "80% Palestine", "No side" */
export function sideWord(t: Topic, v: number) {
  const n = Math.round(Math.abs(v) * 50)
  return n < 3 ? 'No side' : `${n}% ${v > 0 ? t.a.name : t.b.name}`
}
