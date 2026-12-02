import { Link } from 'react-router-dom'

export const TESTS = [
  { kind: 'Ideology', title: 'Short', desc: 'Find your family: liberal, conservative, socialist, anarchist, fascist or religious.', meta: '3–5 questions · 1 min', to: '/test/ideology/short' },
  { kind: 'Ideology', title: 'Medium', desc: 'Family, then the branch inside it, then the words that fit you, like "eco-socialist".', meta: '10–20 questions · 3 min', to: '/test/ideology/medium' },
  { kind: 'Axes', title: 'Short', desc: 'One question per axis. Your scores, your regime, your closest ideologies.', meta: '~30 questions · 5 min', to: '/test/axes/short' },
  { kind: 'Axes', title: 'Medium', desc: 'Two or three statements per axis, with confidence for each score.', meta: '~80 statements · 12 min', to: '/test/axes/medium' },
  { kind: 'Axes', title: 'Long', desc: 'Every statement, with a breakdown inside each axis.', meta: '~220 statements · 35 min', to: '/test/axes/long' },
]

export default function Tests() {
  return (
    <div className="page">
      <h1>Choose a test</h1>
      <p className="lede">The ideology tests follow a path of questions to a named result. The axes tests score you on 26 scales and match you to the closest ideologies.</p>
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
  )
}
