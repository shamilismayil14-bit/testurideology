import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allBooks } from '../lib/books'
import { IDEOLOGY_BY_ID } from '../lib/scoring'
import { FIGURES } from '../lib/refs'
import { FAMILY_ORDER } from '../lib/content'
import { ENTITY_BY_KEY } from '../lib/entities'
import EntityImage from '../components/EntityImage'
import Icon from '../components/Icons'
import { CountUp, Reveal } from '../components/Motion'

const PAGE = 24

export default function Books() {
  const books = allBooks()
  const [q, setQ] = useState('')
  const [fam, setFam] = useState('')
  const [n, setN] = useState(PAGE)
  const fams = FAMILY_ORDER.filter((f) => books.some((b) => b.family === f))
  const list = useMemo(() => books.filter((b) => (!fam || b.family === fam)
    && `${b.title} ${b.author} ${b.year ?? ''}`.toLowerCase().includes(q.toLowerCase())), [books, q, fam])
  const years = books.filter((b) => b.year).map((b) => b.year!)
  const span = years.length ? Math.max(...years) - Math.min(...years) : 0
  return (
    <div className="wrap list-page">
      <small className="crumb"><Link to="/">Home</Link> / Books</small>
      <span className="eyebrow red">— Political library</span>
      <h1 className="display">Books and key texts</h1>
      <p className="lede">The founding texts behind every ideology and the writings of the figures on the site: where each current's ideas actually come from.</p>
      <div className="stats">
        <div><b><CountUp to={books.length} /></b><span>texts</span></div>
        <div><b><CountUp to={fams.length} /></b><span>families</span></div>
        <div><b>~<CountUp to={span} /></b><span>years of history</span></div>
      </div>
      <div className="stat-tiles">{fams.map((f) => <button key={f} className={'stat-tile' + (fam === f ? ' on' : '')} onClick={() => { setFam(fam === f ? '' : f); setN(PAGE) }}><b>{books.filter((b) => b.family === f).length}</b><span>{f}</span></button>)}</div>
      <div className="searchbar"><Icon name="search" size={18} /><input placeholder="Search a book, author or year" value={q} onChange={(e) => { setQ(e.target.value); setN(PAGE) }} /></div>
      <div className="panel">
        <h2>{fam || 'All texts'}</h2>
        <small className="muted">Showing {Math.min(n, list.length)} of {list.length}</small>
        <div className="book-grid">
          {list.slice(0, n).map((b) => {
            const fig = b.figures[0] ? FIGURES.find((f) => f.id === b.figures[0]) : null
            const fe = fig ? ENTITY_BY_KEY[`f:${fig.id}`] : null
            return (
              <Reveal key={b.title} className="book">
                <div className="book-top">
                  {fe ? <EntityImage e={fe} size={48} /> : <span className="book-ic"><Icon name="book" size={22} /></span>}
                  {b.author || fig ? <div><small>Author</small><b>{b.author || fig?.name}</b></div>
                    : <div><small>Key text of</small><b>{IDEOLOGY_BY_ID[b.ideologies[0]]?.name}</b></div>}
                  {b.year && <span className="yr">{b.year < 0 ? `${-b.year} BC` : b.year}</span>}
                </div>
                <h3><Icon name="book" size={18} /> {b.title}</h3>
                <div className="book-links">
                  {b.ideologies.slice(0, 3).map((id) => <Link key={id} to={`/library/${IDEOLOGY_BY_ID[id].slug}`} className="tag">{IDEOLOGY_BY_ID[id].name}</Link>)}
                  {b.figures.slice(0, 2).map((id) => <Link key={id} to={`/figures/${id}`} className="tag">{ENTITY_BY_KEY[`f:${id}`]?.name}</Link>)}
                </div>
              </Reveal>
            )
          })}
        </div>
        {n < list.length && <button className="btn-ghost more" onClick={() => setN(n + PAGE * 2)}>Show more</button>}
      </div>
    </div>
  )
}
