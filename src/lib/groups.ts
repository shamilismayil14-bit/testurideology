import type { Profile } from './types'

/** The 11 summary axes for the one-page result (user's grouping). Each part: axis id and sign
 * (+1 = the axis's first pole counts toward the group's first pole). Position axes use a fixed scale. */
export interface Group {
  id: string; poles: [string, string]; icon: string; parts: [string, 1 | -1][]
  /** icon shown for each side: [axis id, which pole of that axis] */
  icons: [[string, 0 | 1], [string, 0 | 1]]
  colours: [string, string]
  /** one-word labels for each side at 60-75 %, 75-90 % and 90-100 % */
  words: [[string, string, string], [string, string, string]]
}
export const GROUPS: Group[] = [
  { id: 'federal', poles: ['Federal', 'Unitary'], icon: '1', icons: [['1', 0], ['1', 1]], parts: [['1', 1]], colours: ['#E8590C', '#5F3DC4'],
    words: [['Localist', 'Federalist', 'Confederalist'], ['Centralist', 'Unitarist', 'Hypercentralist']] },
  { id: 'democracy', poles: ['Democracy', 'Autocracy'], icon: '2b', icons: [['2b', 0], ['2b', 1]], parts: [['2a', 1], ['2b', 1], ['2c', 1], ['22', -1]], colours: ['#0CA678', '#862E9C'],
    words: [['Democratic', 'Participatory', 'Radical democrat'], ['Elitist', 'Authoritarian', 'Autocrat']] },
  { id: 'security', poles: ['Security', 'Liberty'], icon: '14', icons: [['14', 1], ['14', 0]], parts: [['14', -1], ['26', -1], ['25', 1], ['5', 1]], colours: ['#343A40', '#FAB005'],
    words: [['Law-and-order', 'Securitarian', 'Totalitarian'], ['Liberal', 'Civil libertarian', 'Rights absolutist']] },
  { id: 'militaristic', poles: ['Militaristic', 'Pacifist'], icon: '13', icons: [['13', 0], ['13', 1]], parts: [['13', 1]], colours: ['#5C940D', '#74C0FC'],
    words: [['Hawk', 'Militarist', 'Warmonger'], ['Dove', 'Antimilitarist', 'Pacifist']] },
  { id: 'nationalist', poles: ['Nationalist', 'Globalist'], icon: '8', icons: [['8', 1], ['8', 0]], parts: [['8', -1], ['9', 1], ['16', -1], ['23', -1]], colours: ['#C92A2A', '#1C7ED6'],
    words: [['Patriot', 'Nationalist', 'Ultranationalist'], ['Internationalist', 'Globalist', 'Cosmopolitan']] },
  { id: 'economy', poles: ['Planning', 'Free market'], icon: '3', icons: [['3', 1], ['3', 0]], parts: [['3', -1], ['10', 1], ['18', -1], ['21', -1]], colours: ['#E03131', '#F59F00'],
    words: [['Interventionist', 'Socialist', 'Communist'], ['Market-friendly', 'Capitalist', 'Laissez-faire']] },
  { id: 'morality', poles: ['Progressive', 'Traditional'], icon: '4', icons: [['4', 0], ['4', 1]], parts: [['4', 1], ['11', 1], ['20', 1]], colours: ['#D6336C', '#8B5E34'],
    words: [['Reformer', 'Progressive', 'Radical'], ['Conservative', 'Traditionalist', 'Reactionary']] },
  { id: 'religion', poles: ['Secular', 'Religious'], icon: '6', icons: [['6', 0], ['6', 1]], parts: [['6', 1]], colours: ['#15AABF', '#7048E8'],
    words: [['Secular', 'Secularist', 'Strict secularist'], ['Believer', 'Devout', 'Theocrat']] },
  { id: 'egalitarian', poles: ['Egalitarian', 'Hierarchical'], icon: '19', icons: [['19', 0], ['19', 1]], parts: [['19', 1], ['17', -1]], colours: ['#2F9E44', '#5C3D2E'],
    words: [['Fair-minded', 'Egalitarian', 'Leveller'], ['Meritocrat', 'Elitist', 'Aristocrat']] },
  { id: 'revolution', poles: ['Revolutionary', 'Reformist'], icon: '15', icons: [['15', 1], ['15', 0]], parts: [['15', -1]], colours: ['#F03E3E', '#339AF0'],
    words: [['Radical', 'Revolutionary', 'Insurrectionary'], ['Gradualist', 'Reformist', 'Institutionalist']] },
  { id: 'technology', poles: ['Technological', 'Natural'], icon: '12', icons: [['12', 0], ['12', 1]], parts: [['12', 1]], colours: ['#0B7285', '#82C91E'],
    words: [['Tech-friendly', 'Technophile', 'Transhumanist'], ['Tech-wary', 'Naturalist', 'Primitivist']] },
  { id: 'ecology', poles: ['Ecological', 'Growth'], icon: '7', icons: [['7', 0], ['7', 1]], parts: [['7', 1]], colours: ['#2B8A3E', '#F76707'],
    words: [['Green', 'Environmentalist', 'Deep ecologist'], ['Pro-growth', 'Developmentalist', 'Extractivist']] },
]

const POSITION: Record<string, Record<string, number>> = {
  '25': { punishment: 2, rehabilitation: -1, abolition: -2 },          // toward security
  '20': { restore: -2, preserve: -1, change: 1, remake: 2 },           // toward progressive
}

/** Group score -2..+2 toward the group's first pole, or null if nothing answered. */
export function groupScore(p: Profile, g: Group): number | null {
  const xs: number[] = []
  for (const [id, sign] of g.parts) {
    const a = p.axes[id]
    if (!a) continue
    if (POSITION[id]) { if (a.position && POSITION[id][a.position] != null) xs.push(POSITION[id][a.position] * sign) }
    else if (a.score != null) xs.push(a.score * sign)
  }
  return xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : null
}

/** One word for a group at a given score, or null in the middle (40-60 %). */
export function groupWord(g: Group, s: number | null): { word: string; strength: number } | null {
  if (s == null) return null
  const pct = ((s + 2) / 4) * 100
  const side = pct >= 50 ? 0 : 1
  const lean = side === 0 ? pct : 100 - pct
  if (lean < 60) return null
  const level = lean >= 90 ? 2 : lean >= 75 ? 1 : 0
  return { word: g.words[side][level], strength: lean }
}

/** The three strongest one-word descriptions, e.g. "Totalitarian · Theocratic · Communist". */
export function epithet(p: Profile, n = 3): string[] {
  return GROUPS.map((g) => groupWord(g, groupScore(p, g)))
    .filter((x): x is { word: string; strength: number } => !!x)
    .sort((a, b) => b.strength - a.strength)
    .slice(0, n)
    .map((x) => x.word)
}
