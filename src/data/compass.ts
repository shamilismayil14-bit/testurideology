// The compass test: three axes, answers strongly agree / agree / disagree / strongly disagree only.
// Statements chosen by the user (6 Dec 2026). Each scores one axis.
// econ: -10 left … +10 right · auth: -10 liberty … +10 authority · social: -10 progressive … +10 conservative
// dir +1: agreeing moves toward right / authority / conservative; -1: toward left / liberty / progressive.

export type CAxis = 'econ' | 'auth' | 'social'
export interface CQ { id: string; text: string; axis: CAxis; dir: 1 | -1 }
export interface CCat { id: CAxis; name: string; qs: CQ[] }

const q = (axis: CAxis, n: number, dir: 1 | -1, text: string): CQ => ({ id: `${axis[0]}${n}`, axis, dir, text })
const L = -1 as const, R = 1 as const

export const CATEGORIES: CCat[] = [
  { id: 'econ', name: 'Economy', qs: [
    q('econ', 1, L, 'Class divides people more deeply than nationality does.'),
    q('econ', 2, R, 'Keeping prices stable matters more than keeping everyone in work.'),
    q('econ', 3, L, "Companies won't protect the environment unless the law makes them."),
    q('econ', 4, L, 'People should give what they can and receive what they need.'),
    q('econ', 5, R, 'The less the state interferes in the market, the freer people are.'),
    q('econ', 6, L, 'Land should be held in common, not bought and sold.'),
    q('econ', 7, R, 'Inheriting wealth is a fair way to pass on what a family has earned.'),
    q('econ', 8, L, 'The whole economy should run according to a plan.'),
    q('econ', 9, L, 'The rich should pay a higher share of their income in tax than the poor.'),
    q('econ', 10, L, 'Healthcare should be free for everyone, paid for by taxes.'),
    q('econ', 11, L, 'Education, including university, should be free.'),
    q('econ', 12, L, 'Private schools should be abolished.'),
    q('econ', 13, L, 'Private hospitals should be abolished.'),
    q('econ', 14, L, 'Countries sometimes need tariffs to protect their own industry.'),
    q('econ', 15, R, 'Profit is a fair reward for taking risks.'),
    q('econ', 16, R, 'Cutting taxes on business creates jobs for everyone.'),
    q('econ', 17, R, 'Most people who are poor could escape it by working harder.'),
    q('econ', 18, R, 'Private companies usually run services better than the state.'),
    q('econ', 19, R, 'Unemployment benefits should be kept low so people look for work.'),
    q('econ', 20, R, 'A real free market needs rules that stop giant companies from becoming monopolies.'),
    q('econ', 21, L, 'Fossil fuels should be phased out, even if energy gets more expensive.'),
    q('econ', 22, L, 'Undocumented immigrants should be offered a path to citizenship.'),
    q('econ', 23, R, 'Immigration should be reduced.'),
  ] },
  { id: 'auth', name: 'Authority', qs: [
    q('auth', 1, R, 'Society needs a state.'),
    q('auth', 2, R, 'Every society needs people who command and people who obey.'),
    q('auth', 3, R, "Watching everyone's communications is a price worth paying for security."),
    q('auth', 4, L, 'Owning cannabis should be legal.'),
    q('auth', 5, L, 'Using any drug should not be a crime.'),
    q('auth', 6, L, 'Fighting terrorism is no excuse for cutting civil liberties.'),
    q('auth', 7, L, 'The death penalty should be abolished.'),
    q('auth', 8, R, 'The main purpose of prison should be punishment, not rehabilitation.'),
    q('auth', 9, R, 'The state should have an official religion.'),
    q('auth', 10, R, 'The state should actively promote atheism.'),
    q('auth', 11, L, 'Most taxes should stay in the region where they were collected.'),
    q('auth', 12, L, 'Every people has the right to decide its own future, including independence.'),
    q('auth', 13, R, 'The state should be able to ban organisations that threaten it.'),
    q('auth', 14, L, 'Offensive opinions should still be legal to express.'),
    q('auth', 15, R, 'People with serious inherited disabilities should be prevented from having children.'),
    q('auth', 16, L, 'Pupils should not be forced to attend lessons.'),
    q('auth', 17, R, 'A one-party state gets things done faster than a multi-party system.'),
    q('auth', 18, R, 'I would support my country whether it was right or wrong.'),
    q('auth', 19, L, "Being proud of your country makes little sense when nobody chooses where they're born."),
    q('auth', 20, R, 'The enemy of my enemy is my friend.'),
    q('auth', 21, R, 'Military interventions abroad are sometimes justified.'),
    q('auth', 22, L, "Police should always need a judge's permission to search a home."),
  ] },
  { id: 'social', name: 'Social values', qs: [
    q('social', 1, L, 'Race is a social construct.'),
    q('social', 2, R, 'Different peoples are better off living separately.'),
    q('social', 3, L, 'No culture is more civilised than another.'),
    q('social', 4, R, "Abortion should be illegal unless the mother's life is at risk."),
    q('social', 5, L, 'Smacking children should be against the law.'),
    q('social', 6, R, 'The most important thing a child can learn is discipline.'),
    q('social', 7, R, 'A mother can work, but her first duty is to her home.'),
    q('social', 8, L, 'People can be fully moral without any religion.'),
    q('social', 9, L, 'There is nothing wrong with sex before marriage.'),
    q('social', 10, L, 'Same-sex couples should be able to adopt children.'),
    q('social', 11, L, 'Trans people should be able to change their legal gender.'),
    q('social', 12, R, "Traditions are worth keeping even when we can't explain them."),
    q('social', 13, R, 'Justice means paying back harm with equal harm.'),
    q('social', 14, R, 'Pornography should be banned.'),
    q('social', 15, L, 'Differences between how men and women behave are mostly learned, not natural.'),
    q('social', 16, R, 'Divorce should be harder to get.'),
    q('social', 17, L, 'Assisted dying should be legal for terminally ill adults.'),
  ] },
]
export const QUESTIONS = CATEGORIES.flatMap((c) => c.qs)

export const C_ANSWERS: [number, string][] = [[2, 'Strongly agree'], [1, 'Agree'], [-1, 'Disagree'], [-2, 'Strongly disagree']]

export type CScore = Record<CAxis, number>
/** Score -10..10 on each axis from answers (id -> -2..2). */
export function compassScore(a: Record<string, number>): CScore {
  const r = { econ: 0, auth: 0, social: 0 }
  for (const ax of ['econ', 'auth', 'social'] as CAxis[]) {
    const qs = QUESTIONS.filter((x) => x.axis === ax && a[x.id] != null)
    r[ax] = qs.length ? Math.round((qs.reduce((s, x) => s + a[x.id] * x.dir, 0) / (qs.length * 2)) * 100) / 10 : 0
  }
  return r
}

export function quadrant(econ: number, auth: number) {
  const e = econ < -2 ? 'left' : econ > 2 ? 'right' : 'centre'
  const s = auth > 2 ? 'Authoritarian' : auth < -2 ? 'Libertarian' : ''
  if (!s && e === 'centre') return 'Centre'
  return s ? `${s} ${e}` : e[0].toUpperCase() + e.slice(1)
}
export const socialWord = (v: number) => (v <= -6 ? 'Very progressive' : v < -2 ? 'Progressive' : v <= 2 ? 'Moderate' : v < 6 ? 'Conservative' : 'Very conservative')
