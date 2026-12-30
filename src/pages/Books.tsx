import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { allBooks } from '../lib/books'
import { IDEOLOGY_BY_ID } from '../lib/scoring'
import { FIGURES } from '../lib/refs'
import { FAMILY_ORDER } from '../lib/content'
import { ENTITY_BY_KEY } from '../lib/entities'
import EntityImage from '../components/EntityImage'
import Icon from '../components/Icons'
import Band, { BandSearch, SideFilter } from '../components/Band'
import { Reveal } from '../components/Motion'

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
    <>
      <Band title="Books and key texts" side={<BandSearch value={q} onChange={(v) => { setQ(v); setN(PAGE) }} placeholder="Search a book, author or year" />}>{books.length} founding texts behind the ideologies and figures on the site, across about {span} years.</Band>
      <div className="wrap cat">
        <aside className="cat-side"><SideFilter label="Family" all="Every family" value={fam} onPick={(v) => { setFam(v); setN(PAGE) }} items={fams.map((f) => ({ id: f, n: books.filter((b) => b.family === f).length }))} /></aside>
        <div className="cat-main">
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
      </div>
    </>
  )
}
