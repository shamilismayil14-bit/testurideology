export interface Statement {
  id: string
  text: string
  facet: string
  dir?: number
  position?: string
  reportOnly?: boolean
  reportKey?: string
}
export interface LadderOption { label: string; value: number | string }
export interface Axis {
  short?: string[]
  id: string
  sheet: string
  name: string
  kind: 'two-pole' | 'position'
  poles?: [string, string]
  positions?: string[]
  statements: Statement[]
  ladder: { question: string; options: LadderOption[] }
  medium: string[]
  partyQuestion?: { question: string; options: { label: string; answers: Record<string, number> }[] }
  basisQuestion?: { question: string; options: { label: string; statement: string | null }[] }
}
export interface Ideology {
  id: string
  slug: string
  name: string
  family: string
  /** Radical left, Left, Centre-left, Centre, Centre-right, Right, Far right, Third Position, Libertarian or Anarchist */
  spectrum: string
  branch: string
  colourFamily: string
  religiousTint: boolean
  colour: string
  panel: string
  texts: string
  answers: Record<string, number>
  workbook: { regime?: string; time?: string; justice?: string }
}
/** Answers given by a person (or a reference profile). Statement answers are -2..2; ladder answers per axis. */
export interface AnswerSet {
  statements: Record<string, number>
  ladder: Record<string, number | string>
  /** sides taken in conflicts and issues that have no statement of their own: -2..2, + = the first side (lib/stances.ts) */
  pos?: Record<string, number>
  /** the person's own religion, if they gave it (lib/faith.ts) */
  faith?: string
  /** regions the person wants to see first, in order (lib/regions.ts) */
  regions?: string[]
}
export interface Known { v: Record<string, number>; est: Record<string, true>; weight: number }
export interface FacetScore { name: string; score: number | null; n: number }
export interface AxisScore {
  axisId: string
  score: number | null // two-pole: -2..2
  position: string | null // position axes
  facets: FacetScore[]
  n: number
  confidence: 'high' | 'medium' | 'low' | 'none'
}
export interface Profile {
  axes: Record<string, AxisScore>
  basis: string // '' unknown
  party: string // '' unknown
  regime: string
  /** the raw statement answers (-2..+2), when known; matching compares these statement by statement */
  answers?: Record<string, number | null>
  /** a person's sides, faith and regions */
  pos?: Record<string, number>
  faith?: string
  regions?: string[]
  /** an ideology's, country's, party's or figure's sides; only compared with a person's */
  known?: Known
}
export interface FlowOption { label: string; next?: string; result?: string | null; resultName?: string; family?: { family: string; start?: string; modifier?: string } }
export interface FlowNode { id: string; code: string; question: string; options: FlowOption[] }
export interface Flows {
  nodes: Record<string, FlowNode>
  roots: Record<string, string>
  entries: Record<string, Record<string, string>>
  modifiers: Record<string, { question: string; modifier: string }[]>
}
