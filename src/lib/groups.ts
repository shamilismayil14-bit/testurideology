import type { Profile } from './types'

/** The 11 summary axes for the one-page result (user's grouping). Each part: axis id and sign
 * (+1 = the axis's first pole counts toward the group's first pole). Position axes use a fixed scale. */
export interface Group { id: string; poles: [string, string]; icon: string; parts: [string, 1 | -1][] }
export const GROUPS: Group[] = [
  { id: 'federal', poles: ['Federal', 'Unitary'], icon: '1', parts: [['1', 1]] },
  { id: 'democracy', poles: ['Democracy', 'Autocracy'], icon: '2b', parts: [['2a', 1], ['2b', 1], ['2c', 1], ['22', -1]] },
  { id: 'security', poles: ['Security', 'Liberty'], icon: '14', parts: [['14', -1], ['26', -1], ['25', 1], ['5', 1]] },
  { id: 'militaristic', poles: ['Militaristic', 'Pacifist'], icon: '13', parts: [['13', 1]] },
  { id: 'nationalist', poles: ['Nationalist', 'Globalist'], icon: '8', parts: [['8', -1], ['9', 1], ['16', -1], ['23', -1]] },
  { id: 'economy', poles: ['Planning', 'Free market'], icon: '3', parts: [['3', -1], ['10', 1], ['18', -1], ['21', -1]] },
  { id: 'morality', poles: ['Progressive', 'Traditional'], icon: '4', parts: [['4', 1], ['11', 1], ['20', 1]] },
  { id: 'religion', poles: ['Secular', 'Religious'], icon: '6', parts: [['6', 1]] },
  { id: 'egalitarian', poles: ['Egalitarian', 'Hierarchical'], icon: '19', parts: [['19', 1], ['17', -1]] },
  { id: 'technology', poles: ['Technological', 'Natural'], icon: '12', parts: [['12', 1]] },
  { id: 'ecology', poles: ['Ecological', 'Growth'], icon: '7', parts: [['7', 1]] },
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
