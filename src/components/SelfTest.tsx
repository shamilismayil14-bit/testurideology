import { Link } from 'react-router-dom'
import { IDEOLOGY_BY_ID, closestIdeologies } from '../lib/scoring'
import type { Profile } from '../lib/types'
import { foreignOf, takeIdeologyTest } from '../lib/selftest'
import { encodeF } from '../lib/foreign'
import { Flag } from './ui'

/** What this entry gets when it "takes" each test with its own answers. */
export default function SelfTest({ p, entryKey, name }: { p: Profile; entryKey: string; name: string }) {
  const t = takeIdeologyTest(p)
  const res = IDEOLOGY_BY_ID[t.id]
  const ax = closestIdeologies(p, 1)[0]
  const f = foreignOf(entryKey)
  return (
    <section className="selftest">
      <h2>If {name} took the tests</h2>
      <div className="bt-row three">
        <div>
          <span className="small">Ideology test</span>
          {res ? <b><Flag id={res.id} h={18} /> <Link to={`/library/${res.slug}`}>{res.name}</Link></b> : <b>—</b>}
          {res && <span className="small">{res.family} · {res.spectrum}</span>}
        </div>
        <div>
          <span className="small">Long axes test, closest</span>
          <b><Flag id={ax.ideology.id} h={18} /> <Link to={`/library/${ax.ideology.slug}`}>{ax.ideology.name}</Link></b>
          <span className="small">{ax.sim}% match</span>
        </div>
        <div>
          <span className="small">Foreign policy</span>
          {f ? <b><Link to={`/result/foreign?a=${encodeF(f.answers)}`}>{f.top.type.name}</Link></b> : <b>—</b>}
          <span className="small">{f ? `${f.top.sim}% match` : 'Not scored yet'}</span>
        </div>
      </div>
      <details>
        <summary>How {name} would answer the ideology test</summary>
        <ol className="small">{t.steps.map((s, i) => <li key={i}>{s.q} <b>{s.answer}</b></li>)}</ol>
        <p className="small">Worked out from the statement answers: at each question, the answer whose ideologies answer the statements most like {name} does.</p>
      </details>
    </section>
  )
}
