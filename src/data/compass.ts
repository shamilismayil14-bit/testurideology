// Simplified two-axis compass test. DRAFT questions: the user will choose the final set.
// Each statement moves one axis: 'econ' (-10 left … +10 right) or 'auth' (-10 libertarian … +10 authoritarian).
// dir: +1 means agreeing pushes right / authoritarian; -1 means agreeing pushes left / libertarian.
// Answers: strongly agree, agree, disagree, strongly disagree (no neutral, as in the original compass test).

export type CAxis = 'econ' | 'auth'
export interface CQ { id: string; text: string; axis: CAxis; dir: 1 | -1 }
export interface CCat { id: string; name: string; qs: CQ[] }

export const CATEGORIES: CCat[] = [
  { id: 'nation', name: 'National policy', qs: [
    { id: 'n1', text: 'Companies should be free to move factories to whichever country is cheapest.', axis: 'econ', dir: 1 },
    { id: 'n2', text: 'I am loyal to my country even when its government is wrong.', axis: 'auth', dir: 1 },
    { id: 'n3', text: 'Military service should be a duty for every young citizen.', axis: 'auth', dir: 1 },
    { id: 'n4', text: 'International trade deals mostly benefit big corporations, not ordinary people.', axis: 'econ', dir: -1 },
    { id: 'n5', text: 'A nation needs strong borders to keep its identity.', axis: 'auth', dir: 1 },
    { id: 'n6', text: 'Foreign aid is mostly wasted money.', axis: 'econ', dir: 1 },
    { id: 'n7', text: 'People should be free to criticise their country\'s history, even its heroes.', axis: 'auth', dir: -1 },
    { id: 'n8', text: 'Water, electricity and railways should never be sold to private owners.', axis: 'econ', dir: -1 },
    { id: 'n9', text: 'Children should pledge loyalty to the flag at school.', axis: 'auth', dir: 1 },
    { id: 'n10', text: 'Rich countries should open their markets fully to products from poor countries.', axis: 'econ', dir: 1 },
  ] },
  { id: 'economy', name: 'Economy', qs: [
    { id: 'e1', text: 'The market, not the government, is the best judge of what people need.', axis: 'econ', dir: 1 },
    { id: 'e2', text: 'Big industries should be owned by the public.', axis: 'econ', dir: -1 },
    { id: 'e3', text: 'The rich should pay a much bigger share in taxes.', axis: 'econ', dir: -1 },
    { id: 'e4', text: 'Most poor people are poor because of their own choices.', axis: 'econ', dir: 1 },
    { id: 'e5', text: 'Profits are a fair reward for taking risks.', axis: 'econ', dir: 1 },
    { id: 'e6', text: 'A minimum wage protects workers and should be raised.', axis: 'econ', dir: -1 },
    { id: 'e7', text: 'Unions are good for workers and for the economy.', axis: 'econ', dir: -1 },
    { id: 'e8', text: 'Lower taxes on business create jobs for everyone.', axis: 'econ', dir: 1 },
    { id: 'e9', text: 'Healthcare should be free for everyone and paid for by taxes.', axis: 'econ', dir: -1 },
    { id: 'e10', text: 'Inheritance is a fair way to pass on what a family has earned.', axis: 'econ', dir: 1 },
    { id: 'e11', text: 'Landlords earn money without doing useful work.', axis: 'econ', dir: -1 },
    { id: 'e12', text: 'Government regulation usually does more harm than good.', axis: 'econ', dir: 1 },
  ] },
  { id: 'social', name: 'Social values', qs: [
    { id: 's1', text: 'Children need discipline more than freedom.', axis: 'auth', dir: 1 },
    { id: 's2', text: 'Older traditions deserve respect even when we do not understand them.', axis: 'auth', dir: 1 },
    { id: 's3', text: 'Art and culture should be free to shock and offend.', axis: 'auth', dir: -1 },
    { id: 's4', text: 'Schools should teach children to question authority.', axis: 'auth', dir: -1 },
    { id: 's5', text: 'A good society needs a clear sense of right and wrong that everyone follows.', axis: 'auth', dir: 1 },
    { id: 's6', text: 'People should be free to live however they like, as long as they harm no one.', axis: 'auth', dir: -1 },
    { id: 's7', text: 'Immigrants should adopt the customs of their new country.', axis: 'auth', dir: 1 },
    { id: 's8', text: 'Charity is better than state welfare for helping people in need.', axis: 'econ', dir: 1 },
    { id: 's9', text: 'Strong families are the foundation of a strong nation.', axis: 'auth', dir: 1 },
    { id: 's10', text: 'Equality between all people matters more than social order.', axis: 'auth', dir: -1 },
  ] },
  { id: 'state', name: 'State authority and civil liberties', qs: [
    { id: 'a1', text: 'Police should have more power to stop crime, even if some freedoms are lost.', axis: 'auth', dir: 1 },
    { id: 'a2', text: 'The government should not be able to read people\'s messages without a judge\'s permission.', axis: 'auth', dir: -1 },
    { id: 'a3', text: 'A country sometimes needs a strong leader more than elections.', axis: 'auth', dir: 1 },
    { id: 'a4', text: 'The death penalty should be used for the worst crimes.', axis: 'auth', dir: 1 },
    { id: 'a5', text: 'People should be free to protest, even when it disrupts others.', axis: 'auth', dir: -1 },
    { id: 'a6', text: 'Newspapers and television should be free to criticise the government.', axis: 'auth', dir: -1 },
    { id: 'a7', text: 'Extremist parties should be banned.', axis: 'auth', dir: 1 },
    { id: 'a8', text: 'Adults should be allowed to use drugs if they want to.', axis: 'auth', dir: -1 },
    { id: 'a9', text: 'Obeying the law is always right, even when the law is unjust.', axis: 'auth', dir: 1 },
    { id: 'a10', text: 'Prisons should focus on helping people change, not on punishment.', axis: 'auth', dir: -1 },
  ] },
  { id: 'faith', name: 'Religion and faith', qs: [
    { id: 'r1', text: 'Laws should be based on religious values.', axis: 'auth', dir: 1 },
    { id: 'r2', text: 'Religion should be kept out of schools.', axis: 'auth', dir: -1 },
    { id: 'r3', text: 'Insulting religion should be punished by law.', axis: 'auth', dir: 1 },
    { id: 'r4', text: 'A society without faith loses its moral compass.', axis: 'auth', dir: 1 },
    { id: 'r5', text: 'People should be free to leave their religion or have none.', axis: 'auth', dir: -1 },
    { id: 'r6', text: 'Religious groups should pay taxes like any business.', axis: 'econ', dir: -1 },
    { id: 'r7', text: 'The state should support one official religion.', axis: 'auth', dir: 1 },
    { id: 'r8', text: 'Scientific evidence should count for more than religious teaching in public policy.', axis: 'auth', dir: -1 },
  ] },
  { id: 'sex', name: 'Sex', qs: [
    { id: 'x1', text: 'What adults do in private is nobody else\'s business.', axis: 'auth', dir: -1 },
    { id: 'x2', text: 'Same-sex couples should have the same rights as other couples.', axis: 'auth', dir: -1 },
    { id: 'x3', text: 'Sex education in schools should be replaced by teaching abstinence.', axis: 'auth', dir: 1 },
    { id: 'x4', text: 'Abortion should be a woman\'s own decision.', axis: 'auth', dir: -1 },
    { id: 'x5', text: 'Pornography should be banned.', axis: 'auth', dir: 1 },
    { id: 'x6', text: 'Sex outside marriage is wrong.', axis: 'auth', dir: 1 },
    { id: 'x7', text: 'Sex work between consenting adults should be legal.', axis: 'auth', dir: -1 },
    { id: 'x8', text: 'Men and women should share housework and childcare equally.', axis: 'auth', dir: -1 },
  ] },
]
export const QUESTIONS = CATEGORIES.flatMap((c) => c.qs.map((q) => ({ ...q, cat: c.id })))

/** Strongly agree … strongly disagree. */
export const C_ANSWERS: [number, string][] = [[2, 'Strongly agree'], [1, 'Agree'], [-1, 'Disagree'], [-2, 'Strongly disagree']]

/** Score -10..10 on each axis from answers (id -> -2..2). */
export function compassScore(a: Record<string, number>): { econ: number; auth: number } {
  const r = { econ: 0, auth: 0 }
  for (const ax of ['econ', 'auth'] as CAxis[]) {
    const qs = QUESTIONS.filter((q) => q.axis === ax && a[q.id] != null)
    r[ax] = qs.length ? Math.round((qs.reduce((s, q) => s + a[q.id] * q.dir, 0) / (qs.length * 2)) * 100) / 10 : 0
  }
  return r
}

export function quadrant(econ: number, auth: number) {
  const e = econ < -2 ? 'left' : econ > 2 ? 'right' : 'centre'
  const s = auth > 2 ? 'Authoritarian' : auth < -2 ? 'Libertarian' : ''
  if (!s && e === 'centre') return 'Centre'
  return s ? `${s} ${e}` : e[0].toUpperCase() + e.slice(1)
}
