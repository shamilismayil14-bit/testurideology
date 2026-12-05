import type { Profile } from './types'
import { AXIS_BY_ID, IDEOLOGIES, ideologyProfile } from './scoring'

/** Values: smaller, concrete labels drawn from answers, separate from the 28 axes and the ideologies.
 *  Terms: `s:<statement>` = agreement with a statement, `a:<axis>` = the axis score toward its first pole,
 *  `p:<axis>=<position>` = holding that position on a position axis. A leading '-' flips a term. */
export interface Value { id: string; name: string; cat: string; about: string; terms: string[] }

const V = (cat: string, name: string, terms: string, about: string): Value => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), name, cat, about, terms: terms.split(' '),
})

export const VALUE_CATS: [string, string][] = [
  ['government', 'Government'], ['economy', 'Economy'], ['society', 'Society'], ['freedom', 'Freedom and justice'],
  ['world', 'Nation and world'], ['nature', 'Nature and technology'], ['method', 'Change'],
]

export const VALUES: Value[] = [
  V('government', 'Federalism', 'a:1 s:1.1 s:1.2 s:1.5', 'Power shared between a central government and regions that make many of their own laws.'),
  V('government', 'Centralism', '-a:1 s:1.3 s:1.4 s:1.6', 'One central government makes the laws and can overrule the regions.'),
  V('government', 'Self-determination', 's:1.8 s:1.9 s:8.5', 'Peoples and regions decide their own future, up to leaving a state.'),
  V('government', 'Direct democracy', 's:2a.1 s:2a.6 s:2c.1 -s:24.5', 'The people decide directly and can recall officials at any time.'),
  V('government', 'Sortition', 's:2b.4', 'Some officials chosen by lot, like a jury, instead of by election.'),
  V('government', 'Multi-party democracy', 's:2c.R1 s:2b.1 s:2c.5', 'Several parties compete in open elections, with a free press.'),
  V('government', 'One-party state', 's:2c.R2 -s:2c.R1', 'A single party guides the state.'),
  V('government', 'Technocracy', 's:2b.R4 s:11.1 s:24.1', 'Experts and evidence, rather than voters, should steer government.'),
  V('government', 'Monarchism', 'a:22 s:22.1 s:22.2', 'A hereditary monarch as head of state.'),
  V('government', 'Republicanism', '-a:22 s:22.3 s:22.4', 'No one should hold office by birth; the head of state is elected or there is none.'),
  V('government', 'Strongman rule', 's:2a.3 s:2c.3 s:2b.R7', 'One strong leader who stands above the law and needs no elections.'),
  V('government', 'Plutocracy', 's:2b.R3 s:2b.R2', 'The wealthy or property owners should run the state.'),
  V('government', 'Populism', '-a:24 s:24.2 s:24.4 s:24.6', 'Ordinary people against a corrupt elite; politicians must follow the popular will.'),
  V('government', 'Elitism', 'a:24 s:2a.5 s:2b.3', 'A capable few should hold real power.'),
  V('government', 'Separation of powers', 'a:26 s:26.1 s:26.3 s:26.5', 'Independent courts, checks and balances, and a constitution that limits majorities.'),
  V('government', 'Unity of powers', '-a:26 s:26.4 s:26.6 s:26.2', 'One elected body makes and carries out the laws, so the people’s will is not blocked.'),
  V('government', 'Rule of law', 's:2c.2 s:26.1 -s:2c.3', 'Rulers are bound by the law like everyone else.'),

  V('economy', 'Planned economy', '-a:3 s:3.2 s:3.5', 'Major industries publicly owned and producing to a plan.'),
  V('economy', 'Free market', 'a:3 s:3.1 s:3.4 s:3.7', 'Prices and wages set by supply and demand, private ownership protected.'),
  V('economy', 'Welfare state', 's:3.12 s:3.11 -s:3.10', 'Free healthcare and education, paid for by high taxes on the rich.'),
  V('economy', 'Right to work', 's:3.9', 'The state guarantees a job to everyone who wants one.'),
  V('economy', 'Common land', 's:3.6', 'Land owned in common rather than privately.'),
  V('economy', 'Corporatism', 's:3.3 s:18.5 s:18.1 s:18.6', 'Workers, employers and the state organised together by industry, without class conflict.'),
  V('economy', 'Class struggle', '-a:18 s:18.2 s:18.4 s:18.7', 'History moves through class conflict; the working class must take power.'),
  V('economy', 'Workers’ self-management', '-a:21 s:21.3 s:21.4 s:21.7', 'Workers own and run their workplaces and elect their managers.'),
  V('economy', 'Economic nationalism', 'a:10 s:10.1 s:10.2 s:10.5', 'Tariffs and limits on foreign buyers protect national industry.'),
  V('economy', 'Free trade', '-a:10 s:10.3 s:10.4 s:10.6', 'Goods cross borders without tariffs; countries specialise and trade.'),
  V('economy', 'Developmentalism', 's:7.9 s:7.5 s:10.2', 'Industrial development and use of national resources come first.'),

  V('society', 'LGBTQ+ equality', 's:4.1 s:4.2 -s:4.3', 'Equal marriage, adoption and legal recognition for LGBTQ+ people.'),
  V('society', 'Feminism', 's:4.4 s:4.5 -s:4.6', 'Equality between women and men at home and in law.'),
  V('society', 'Reproductive rights', 's:4.5', 'Abortion should be legal.'),
  V('society', 'Family traditionalism', 's:4.6 s:4.7 s:4.10', 'Traditional family roles, hard divorce and respect for elders.'),
  V('society', 'Progressivism', 'a:4 s:4.8 s:4.11', 'Drop customs that no longer fit and face the injustices of the past.'),
  V('society', 'Traditionalism', '-a:4 s:4.9 s:4.12', 'Pass traditions on and honour the nation’s heroes.'),
  V('society', 'Secularism', 'a:6 s:6.1 s:6.5 s:6.6', 'Religion kept out of law-making and public institutions.'),
  V('society', 'State religion', 's:6.4 s:6.3 -a:6', 'An official religion whose leaders have a say in government.'),
  V('society', 'Rationalism', 'a:11 s:11.1 s:11.2 s:11.3', 'Policy built on evidence and scientific consensus.'),
  V('society', 'Faith in politics', 's:11.4 s:11.5', 'Faith as the foundation of political decisions.'),
  V('society', 'Distrust of official accounts', 's:11.6 s:11.7 -s:11.8', 'Official explanations are distrusted; hidden groups shape events.'),
  V('society', 'Collectivism', '-a:17 s:17.6 s:17.7 s:17.2', 'The common good and the community come before the individual.'),
  V('society', 'Individualism', 'a:17 s:17.1 s:17.3 s:17.5', 'Society is a collection of individuals with individual rights.'),
  V('society', 'Egalitarianism', 'a:19 s:19.1 s:19.3 s:19.6', 'Equal power, smaller wealth gaps and no inherited privilege.'),
  V('society', 'Natural hierarchy', '-a:19 s:19.2 s:19.7 s:19.8', 'Social ranks are natural; some are fit to rule over others.'),
  V('society', 'Affirmative action', 's:19.R1', 'Quotas to correct past discrimination.'),
  V('society', 'Class-based universalism', 's:19.R2', 'Help for the disadvantaged based on class, not race or sex.'),

  V('freedom', 'Civil liberties', 'a:14 s:14.1 s:14.3 s:14.6 s:14.9', 'Warrants, free speech and rights that hold even in wartime.'),
  V('freedom', 'Law and order', '-a:14 s:14.2 s:14.7 s:25.3', 'Wide police powers and harsh sentences to stop crime.'),
  V('freedom', 'Moral legislation', 'a:5 s:5.4 s:5.7 s:5.8', 'The state shapes citizens’ character and bans what it sees as immoral.'),
  V('freedom', 'Personal autonomy', '-a:5 s:5.6 s:5.9 s:5.11', 'Adults decide for themselves how to live; the state stays neutral.'),
  V('freedom', 'Drug liberalisation', 's:5.1', 'Adults should be free to use drugs.'),
  V('freedom', 'Right to protest', 's:14.4 s:14.3 -s:14.5', 'Protest and dissent allowed even when disruptive.'),
  V('freedom', 'Penal abolitionism', 'p:25=abolition s:25.6 s:25.7', 'Prisons and police replaced by community alternatives.'),
  V('freedom', 'Rehabilitation', 'p:25=rehabilitation s:25.4 s:25.5', 'Prisons should mainly prepare people for life after release.'),
  V('freedom', 'Capital punishment', 's:25.2', 'The death penalty for the worst crimes.'),

  V('world', 'Internationalism', 'a:8 s:8.2 s:8.6', 'Loyalty to humanity before the nation; borders will one day be unnecessary.'),
  V('world', 'World government', 's:8.1 s:8.3', 'International institutions with power over states, and eventually one government.'),
  V('world', 'National sovereignty', '-a:8 s:8.4 s:8.5 s:8.7', 'The nation decides its own future and gives up no sovereignty.'),
  V('world', 'Anti-imperialism', 'a:9 s:9.1 s:9.4 s:9.7 s:9.9', 'Support for those resisting domination, debt cancellation and reparations.'),
  V('world', 'Imperialism', '-a:9 s:9.5 s:9.8 s:9.10', 'Powerful countries’ firms and bases abroad are good for the world.'),
  V('world', 'Civic belonging', 'a:16 s:16.1 s:16.2 s:16.4', 'Anyone who accepts the laws can belong, whatever their origin.'),
  V('world', 'Ethnic nationalism', '-a:16 s:16.3 s:16.5 s:16.7', 'The nation is defined by ancestry and belongs to its majority.'),
  V('world', 'Open borders', 'a:23 s:23.1 s:23.3 s:23.5', 'Free movement, refugees welcome, a path to citizenship.'),
  V('world', 'Immigration restriction', '-a:23 s:23.2 s:23.4 s:23.6', 'Strict limits on immigration and deportation of the undocumented.'),
  V('world', 'Militarism', 'a:13 s:13.1 s:13.6 s:13.7', 'A strong army, conscription and honour for soldiers.'),
  V('world', 'Pacifism', '-a:13 s:13.4 s:13.5 s:13.8', 'War is never justified; conflicts are settled by negotiation.'),

  V('nature', 'Environmentalism', 'a:7 s:7.1 s:7.4 s:7.7', 'Limit growth and phase out fossil fuels to protect nature.'),
  V('nature', 'Degrowth', 's:7.2 s:7.1 -s:7.10', 'Rich countries should consume less; growth is not the goal.'),
  V('nature', 'Deep ecology', 's:7.6 s:7.7', 'Nature has value in itself, not only for people.'),
  V('nature', 'Productivism', '-a:7 s:7.3 s:7.5 s:7.8', 'Jobs and output come before environmental targets.'),
  V('nature', 'Techno-optimism', 'a:12 s:12.3 s:12.5 s:7.10', 'Technology drives freedom and will solve our problems.'),
  V('nature', 'Transhumanism', 's:12.1 -s:12.2', 'Use technology to overcome ageing and biological limits.'),
  V('nature', 'Return to nature', '-a:12 s:12.6 s:12.7', 'Modern technology has made life worse; return to simpler living.'),

  V('method', 'Revolution', '-a:15 s:15.2 s:15.5', 'The system must be overthrown, not reformed.'),
  V('method', 'Armed struggle', 's:15.3 s:9.2', 'Armed resistance can be legitimate against an unjust order or occupation.'),
  V('method', 'Reformism', 'a:15 s:15.1 s:15.6 s:15.4', 'Fundamental change through elections and gradual steps.'),
  V('method', 'Restoration', 'p:20=restore s:20.1 s:20.2', 'Society was better in an earlier age and should return to it.'),
  V('method', 'Preservation', 'p:20=preserve s:20.3 s:20.4', 'Keep existing institutions and change them only slowly.'),
  V('method', 'Total renewal', 'p:20=remake s:20.7 s:20.8', 'Sweep away the old society and build on new foundations.'),
]
export const VALUE_BY_ID = Object.fromEntries(VALUES.map((v) => [v.id, v]))

/** How strongly a profile holds a value, 0..100, or null if too little was answered. */
export function valueStrength(p: Profile, v: Value): number | null {
  const xs: number[] = []
  for (const raw of v.terms) {
    const neg = raw.startsWith('-'), t = neg ? raw.slice(1) : raw
    const [kind, rest] = [t.slice(0, 1), t.slice(2)]
    let x: number | null | undefined = null
    if (kind === 's') x = p.answers?.[rest]
    else if (kind === 'a') x = p.axes[rest]?.score
    else if (kind === 'p') { const [ax, pos] = rest.split('='); const have = p.axes[ax]?.position; x = have ? (have === pos ? 2 : -1) : null; if (!AXIS_BY_ID[ax]) x = null }
    if (x != null) xs.push(neg ? -x : x)
  }
  if (!xs.length || xs.length * 2 < v.terms.length) return null
  const m = xs.reduce((s, x) => s + x, 0) / xs.length
  return Math.round(((m + 2) / 4) * 100)
}

export const HOLD = 80 // a value counts as yours from here

export function valuesOf(p: Profile, min = HOLD) {
  return VALUES.map((v) => ({ v, s: valueStrength(p, v) })).filter((x): x is { v: Value; s: number } => x.s != null && x.s >= min).sort((a, b) => b.s - a.s)
}

let cache: Record<string, { id: string; s: number }[]> | null = null
/** For each value, the ideologies that hold it, strongest first. */
export function valueHolders(): Record<string, { id: string; s: number }[]> {
  if (cache) return cache
  cache = Object.fromEntries(VALUES.map((v) => [v.id, [] as { id: string; s: number }[]]))
  for (const i of IDEOLOGIES) for (const { v, s } of valuesOf(ideologyProfile(i.id))) cache[v.id].push({ id: i.id, s })
  for (const k in cache) cache[k].sort((a, b) => b.s - a.s)
  return cache
}

export const CAT_COLOUR: Record<string, string> = {
  government: '#2D4C86', economy: '#B33A1E', society: '#A23C77', freedom: '#A86A00', world: '#1C6FC0', nature: '#2B8A3E', method: '#5F3DC4',
}

/** How a value is measured, in words: each statement or axis that goes into it. */
export function valueParts(v: Value): { text: string; agree: boolean }[] {
  return v.terms.map((raw) => {
    const neg = raw.startsWith('-'), t = neg ? raw.slice(1) : raw
    const kind = t[0], rest = t.slice(2)
    if (kind === 's') {
      const ax = AXIS_BY_ID[rest.split('.')[0]]
      const st = ax?.statements.find((x) => x.id === rest)
      return { text: st ? `“${st.text}”` : rest, agree: !neg }
    }
    if (kind === 'a') { const ax = AXIS_BY_ID[rest]; return { text: `${ax.name} axis, toward ${ax.poles![neg ? 1 : 0].toLowerCase()}`, agree: true } }
    const [ax, pos] = rest.split('='); return { text: `${AXIS_BY_ID[ax].name} axis: “${pos}”`, agree: !neg }
  })
}
