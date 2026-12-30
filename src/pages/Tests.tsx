import { Link, useNavigate } from 'react-router-dom'
import { linked } from '../lib/codec'
import { TakenBanner } from '../components/ui'
import Band from '../components/Band'

export const TESTS = [
  { kind: 'Everything', title: 'Grand test', desc: 'The ideology test, the long axes test and the foreign policy test in a row, on one result page. The most exact result, and the one that best tells close ideologies, figures and parties apart.', meta: '~270 questions · 50 min', to: '/test/grand' },
  { kind: 'Compass', title: 'Political compass', desc: 'The simplest test: three scales (economic left and right, liberty and authority, progressive and conservative), with agree or disagree answers. See your result on a grid with a progressive–conservative bar, or in a 3D cube.', meta: '62 statements · 7 min', to: '/test/compass' },
  { kind: 'Ideology', title: 'Ideology test', desc: 'Simple questions, one at a time, lead you to your ideology. Then optional extras like "green" or "feminist".', meta: '5–10 questions · 2 min', to: '/test/ideology' },
  { kind: 'Axes', title: 'Short', desc: 'One plain agree/disagree statement per axis. Your scores, regime and matches.', meta: '~30 statements · 4 min', to: '/test/axes/short' },
  { kind: 'Axes', title: 'Medium', desc: 'Two or three statements per axis, with confidence for each score.', meta: '~80 statements · 12 min', to: '/test/axes/medium' },
  { kind: 'Axes', title: 'Long', desc: 'Every statement, with a breakdown inside each axis.', meta: '~220 statements · 35 min', to: '/test/axes/long' },
  { kind: 'Foreign policy', title: 'Foreign policy', desc: 'Doctrine statements and which side you take in wars from Korea to Ukraine, Gaza and Iran. Six dimensions and your foreign-policy type.', meta: '37 questions · 8 min', to: '/test/foreign' },
]

export default function Tests() {
  const nav = useNavigate()
  const sorter = linked.sorter(), axes = linked.axes()
  return (
    <>
      <Band title="Choose a test">The ideology test follows a path of questions to a named result. The axes tests score you on 28 axes and match you to the closest ideologies.</Band>
      <div className="wrap tests-page">
      {/* results saved in this browser, as on 12axes */}
      {sorter && <TakenBanner which="ideology" name={sorter.name} onView={() => nav(sorter.url ?? `/result/ideology?i=${sorter.id}`, { state: { fromTest: true } })} />}
      {axes && <TakenBanner which={`${axes.mode ?? ''} axes`.trim()} name={axes.name} onView={() => nav(axes.url ?? `/s/${axes.code}`, { state: { fromTest: true } })} />}
      <div className="cards">
        {TESTS.map((t) => (
          <Link key={t.to} to={t.to} className="card">
            <span className="card-kind">{t.kind}</span>
            <h3>{t.title}</h3>
            <p>{t.desc}</p>
            <span className="card-meta">{t.meta}</span>
          </Link>
        ))}
      </div>
      </div>
    </>
  )
}
