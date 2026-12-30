import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import type { Ideology, Profile } from '../lib/types'
import { AXES, AXIS_BY_ID, IDEOLOGIES, closestIdeologies, ideologyProfile } from '../lib/scoring'
import { GROUPS, groupWord } from '../lib/groups'
import Labels from '../components/Labels'
import { COUNTRIES, FIGURES, PARTIES, closest, refProfile, type Figure } from '../lib/refs'
import { ENTITIES, ENTITY_BY_KEY } from '../lib/entities'
import { AXIS_STYLE, AxisIcon, axisWord, describe } from '../components/ui'
import EntityImage from '../components/EntityImage'
import Icon from '../components/Icons'
import { MatchRing, Reveal } from '../components/Motion'
import { familyStyle } from '../lib/family'
import { inRegions, regionName } from '../lib/regions'
import { StandsResult } from '../components/Sides'
import type { AnswerSet } from '../lib/types'
import { allBooks } from '../lib/books'
import Poster from '../components/Poster'
import { DIMENSIONS, GROUP_NAME, THEME_AXES, ideologyGroups, lean, median, startYear, subSim } from './util'
import WorldMap from './WorldMap'

type Ref = { id: string; name: string; a: string }
const ref2e = (prefix: string, id: string) => ENTITY_BY_KEY[`${prefix}:${id}`]

const SECTIONS: [string, string][] = [
  ['axes', '28 axes'], ['stands', 'Conflicts and issues'], ['apart', 'What sets you apart'], ['compass', 'Compass'], ['figures', 'Figures'], ['countries', 'Countries'],
  ['map', 'Map'], ['books', 'Books'], ['parties', 'Parties'], ['values', 'Values'], ['ideologies', 'Ideologies'],
  ['analysis', 'Axis by axis'], ['disagree', 'Disagreements'], ['government', 'Ideal government'], ['timeline', 'Timeline'],
  ['live', '10 countries'], ['card', 'Result card'], ['compare', 'Compare'],
]

function Sidebar() {
  const [on, setOn] = useState('axes')
  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      const vis = es.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (vis[0]) setOn(vis[0].target.id)
    }, { rootMargin: '-20% 0px -60% 0px' })
    SECTIONS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el) })
    return () => io.disconnect()
  }, [])
  return (
    <aside className="rv-side">
      <small>On this page</small>
      {SECTIONS.map(([id, label]) => (
        <a key={id} href={`#${id}`} className={on === id ? 'on' : ''} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>{label}</a>
      ))}
    </aside>
  )
}

const Box = ({ id, title, aside, children, className = '' }: { id: string; title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) => (
  <Reveal as="section" id={id} className={`rv-box ${className}`}>
    <div className="rv-box-head"><h2>{title}</h2>{aside}</div>
    {children}
  </Reveal>
)

// ------------------------------------------------------------------ 28 axes, grouped under the 12 themes

function AxisSlider({ p, id }: { p: Profile; id: string }) {
  const axis = AXIS_BY_ID[id], sc = p.axes[id], st = AXIS_STYLE[id]
  if (axis.kind === 'position') {
    return (
      <div className="sl sl-pos">
        <div className="sl-top"><b><AxisIcon id={id} size={26} /> {axis.name}</b>{sc?.position && <span style={{ color: st?.colour }}>{sc.position}</span>}</div>
        <div className="sl-steps">{axis.positions!.map((x) => <span key={x} className={x === sc?.position ? 'on' : ''} style={{ ['--c' as string]: st?.colour }}>{x}</span>)}</div>
      </div>
    )
  }
  const s = sc?.score
  if (s == null) return <div className="sl muted"><div className="sl-top"><b>{axis.name}</b><span>not answered</span></div><div className="sl-track" /></div>
  const a = Math.round(((s + 2) / 4) * 100) // toward the first pole
  const side = a >= 50 ? 0 : 1, pct = side === 0 ? a : 100 - a
  const col = side === 0 ? st?.colour : st?.colour2
  const word = axisWord(id, s)
  return (
    <div className="sl">
      <div className="sl-top"><b><AxisIcon id={id} side={side as 0 | 1} size={26} /> {axis.name}</b><span style={{ color: col }}>{pct}% {axis.poles![side]}{word ? ` · ${word}` : ''}</span></div>
      <div className="sl-track">
        <i className="sl-mid" />
        <em className="sl-fill" style={{ left: `${a >= 50 ? 100 - a : 50}%`, width: `${Math.abs(50 - a)}%`, background: col }} />
        <span className="sl-dot" style={{ left: `${100 - a}%`, borderColor: col }} />
      </div>
      <div className="sl-poles">
        {[0, 1].map((k) => <span key={k} className={side === k && pct >= 55 ? 'won' : ''} style={{ ['--c' as string]: k === 0 ? st?.colour : st?.colour2 }}><AxisIcon id={id} side={k as 0 | 1} size={26} /> {axis.poles![k]}</span>)}
      </div>
    </div>
  )
}

function AxesBlock({ p }: { p: Profile }) {
  return (
    <div className="ax-themes">
      {GROUPS.map((g) => {
        const l = lean(p, g)
        const col = l ? g.colours[l.side] : '#888'
        return (
          <div key={g.id} className="ax-theme" style={{ ['--c' as string]: col }}>
            <div className="ax-theme-head">
              <AxisIcon id={g.icons[l?.side ?? 0][0]} side={g.icons[l?.side ?? 0][1]} size={30} />
              <h3>{GROUP_NAME[g.id]}</h3>
              {l && <span className="ax-sum">{l.pct}% {g.poles[l.side]}</span>}
            </div>
            <div className="ax-rows">{THEME_AXES[g.id].map((id) => <AxisSlider key={id} p={p} id={id} />)}</div>
          </div>
        )
      })}
    </div>
  )
}

// ------------------------------------------------------------------ what sets you apart
function Apart({ p }: { p: Profile }) {
  const IG = ideologyGroups()
  const rows = GROUPS.map((g) => {
    const l = lean(p, g); if (!l) return null
    const xs = IG[g.id], med = median(xs)
    // share of ideologies less far toward your side than you
    const less = l.side === 0 ? xs.filter((x) => x < l.a).length : xs.filter((x) => x > l.a).length
    return { g, l, med, pctile: Math.round((100 * less) / xs.length), dist: Math.abs(l.a - med) }
  }).filter(Boolean) as { g: typeof GROUPS[number]; l: NonNullable<ReturnType<typeof lean>>; med: number; pctile: number; dist: number }[]
  if (!rows.length) return null
  const unusual = [...rows].sort((a, b) => b.dist - a.dist)[0]
  const typical = [...rows].sort((a, b) => a.dist - b.dist)[0]
  // tension: two of your strong sides that few ideologies hold together
  const strong = rows.filter((r) => r.l.pct >= 62)
  let best: { a: typeof rows[number]; b: typeof rows[number]; ids: Ideology[] } | null = null
  for (let i = 0; i < strong.length; i++) for (let j = i + 1; j < strong.length; j++) {
    const A = strong[i], B = strong[j]
    const ids = IDEOLOGIES.filter((x) => { const q = ideologyProfile(x.id); const la = lean(q, A.g), lb = lean(q, B.g); return la && lb && la.side === A.l.side && lb.side === B.l.side && la.pct >= 58 && lb.pct >= 58 })
    if (ids.length && (!best || ids.length < best.ids.length)) best = { a: A, b: B, ids }
  }
  const Track = ({ a, med }: { a: number; med: number }) => (
    <div className="ap-track"><i style={{ left: `${100 - med}%` }} /><span style={{ left: `${100 - a}%` }} /></div>
  )
  return (
    <>
      <div className="ap-grid">
        <div className="ap-card hot">
          <div className="ap-head"><span className="tagw">Your most unusual position</span><b>{GROUP_NAME[unusual.g.id]}</b></div>
          <div className="ap-big"><strong>{unusual.pctile}<small>%</small></strong><p>of ideologies lean less toward <b>{unusual.g.poles[unusual.l.side].toLowerCase()}</b> than you do.</p></div>
          <Track a={unusual.l.a} med={unusual.med} />
          <div className="ap-poles"><span>{unusual.g.poles[0]}</span><span>{unusual.g.poles[1]}</span></div>
        </div>
        <div className="ap-card">
          <div className="ap-head"><span className="tagw red">Your most typical position</span></div>
          <b className="ap-name">{GROUP_NAME[typical.g.id]}</b>
          <h3 className="ap-med">{typical.dist <= 6 ? 'At the median' : `Close to the median`}</h3>
          <p>Common ground: most ideologies stand about where you do between {typical.g.poles[0].toLowerCase()} and {typical.g.poles[1].toLowerCase()}.</p>
          <Track a={typical.l.a} med={typical.med} />
          <div className="ap-poles"><span>{typical.g.poles[0]}</span><span>{typical.g.poles[1]}</span></div>
        </div>
      </div>
      {best && (
        <div className="ap-tension">
          <div><span className="tagw">Your internal tension</span>
            <div className="ap-pair"><b style={{ borderColor: best.a.g.colours[best.a.l.side] }}>{best.a.g.poles[best.a.l.side]}</b>+<b style={{ borderColor: best.b.g.colours[best.b.l.side] }}>{best.b.g.poles[best.b.l.side]}</b></div>
          </div>
          <div><p><b>Only {best.ids.length} of {IDEOLOGIES.length} ideologies hold both of these.</b></p>
            <div className="tags">{best.ids.slice(0, 3).map((i) => <Link key={i.id} className="tagw" to={`/library/${i.slug}`}>{i.name}</Link>)}{best.ids.length > 3 && <span className="tagw">+{best.ids.length - 3}</span>}</div>
          </div>
        </div>
      )}
      <div className="ap-legend"><span><i className="tick" /> Ideology median</span><span><i className="dot" /> You</span></div>
    </>
  )
}

// ------------------------------------------------------------------ compass
function Compass({ p, top }: { p: Profile; top: Ideology }) {
  const eco = lean(p, GROUPS.find((g) => g.id === 'economy')!)
  const sec = lean(p, GROUPS.find((g) => g.id === 'security')!)
  const dem = lean(p, GROUPS.find((g) => g.id === 'democracy')!)
  const mor = lean(p, GROUPS.find((g) => g.id === 'morality')!)
  const x = eco ? 100 - eco.a : 50 // planning = left
  const auth = ((sec ? sec.a : 50) + (dem ? 100 - dem.a : 50)) / 2 // 100 = authoritarian
  const y = 100 - auth
  const sp = familyStyle(top.family)
  const ecoWord = groupWord(GROUPS.find((g) => g.id === 'economy')!, eco ? (eco.a / 100) * 4 - 2 : null)?.word ?? 'Mixed economy'
  const morWord = mor ? `${mor.pct >= 75 ? 'Strongly ' : ''}${mor.side === 0 ? 'progressive' : 'traditional'}` : 'In between'
  return (
    <div className="cp">
      <div className="cp-plot">
        <span className="cp-l c-t">Authoritarian</span><span className="cp-l c-b">Libertarian</span><span className="cp-l c-l">Left</span><span className="cp-l c-r">Right</span>
        <div className="cp-grid"><i className="h" /><i className="v" /><span className="cp-you" style={{ left: `${x}%`, top: `${y}%`, background: sp.c }}>✕</span></div>
      </div>
      <div className="cp-tiles">
        {[['Politically', `${top.family} · ${top.spectrum}`, sp.c], ['Economically', ecoWord, '#B33A1E'], ['Socially', morWord, '#A23C77']].map(([k, v, c]) => (
          <div key={k} className="cp-tile" style={{ ['--c' as string]: c }}><span className="cp-ic"><Icon name="compass" size={22} /></span><div><small>{k}</small><b>{v}</b></div></div>
        ))}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ closest figure / country / party block
function Closest({ p, prefix, list, tabs, sub }: { p: Profile; prefix: 'f' | 'c' | 'p'; list: Ref[]; tabs?: [string, (r: Ref) => boolean][]; sub: (r: Ref) => string }) {
  const [t, setT] = useState(0)
  // people who picked regions see those first; the percentages stay the same, only the list is narrower
  const mine: [string, (r: Ref) => boolean] | null = p.regions?.length && list.some((r) => inRegions(`${prefix}:${r.id}`, p.regions)) ? [p.regions.length === 1 ? regionName(p.regions[0]) : 'Your regions', (r) => inRegions(`${prefix}:${r.id}`, p.regions)] : null
  if (mine) tabs = [mine, ...(tabs ?? [['Whole world', () => true]])]
  const pool = tabs ? list.filter((tabs[t] ?? tabs[0])[1]) : list
  const ranked = useMemo(() => closest(p, pool, pool.length), [p, pool])
  const top = ranked[0]
  if (!top) return null
  const e = ref2e(prefix, top.ref.id)
  const used = new Set([top.ref.id])
  const dims = DIMENSIONS.slice(0, 3).map((d) => {
    const best = pool.map((r) => ({ r, s: subSim(p, refProfile(r as never), d.axes) ?? 0 })).sort((a, b) => b.s - a.s).find((x) => !used.has(x.r.id)) ?? null
    if (best) used.add(best.r.id)
    return { d, best }
  })
  const far = ranked.slice(-3).reverse()
  return (
    <>
      {tabs && <div className="seg">{tabs.map(([label], k) => <button key={label} className={k === t ? 'on' : ''} onClick={() => setT(k)}>{label}</button>)}</div>}
      <Link to={e.url} className="cl-hero">
        <span className="cl-img">{prefix === 'c' ? <EntityImage e={e} size={200} /> : <EntityImage e={e} size={128} />}</span>
        <div><h3>{e.name}</h3><p>{sub(top.ref)}</p></div>
        <MatchRing pct={top.sim} colour="var(--red)" />
        <span className="cl-more"><Icon name="plus" size={14} /> Learn more about {e.name}</span>
      </Link>
      <small className="kick">Also close, by dimension</small>
      <div className="cl-dims">
        {dims.map(({ d, best }) => best && (
          <Link key={d.id} to={ref2e(prefix, best.r.id).url} className="cl-dim">
            <EntityImage e={ref2e(prefix, best.r.id)} size={prefix === 'c' ? 64 : 46} />
            <small>{d.label}</small>
            <div><b>{best.r.name}</b><span>{best.s}%</span></div>
          </Link>
        ))}
      </div>
      <div className="far"><small className="kick">Furthest from you</small>{far.map((x) => <Link key={x.ref.id} to={ref2e(prefix, x.ref.id).url} className="tagw">{x.ref.name}</Link>)}</div>
    </>
  )
}

function TopList({ p, list, prefix, n = 8, sub }: { p: Profile; list: Ref[]; prefix: 'f' | 'c' | 'p'; n?: number; sub: (r: Ref) => string }) {
  const ranked = closest(p, list, n)
  return (
    <div className="toplist">
      {ranked.map((x, k) => {
        const e = ref2e(prefix, x.ref.id)
        return (
          <Link key={x.ref.id} to={e.url} className="tl-row">
            <small>{String(k + 1).padStart(2, '0')}</small>
            <EntityImage e={e} size={prefix === 'c' ? 46 : 44} />
            <div><b>{e.name}</b><span>{sub(x.ref)}</span><i><em className="grow" style={{ width: `${x.sim}%` }} /></i></div>
            <strong>{x.sim}%</strong>
          </Link>
        )
      })}
    </div>
  )
}

// ------------------------------------------------------------------ full analysis, axis by axis
function Analysis({ p, fig, cty }: { p: Profile; fig?: Figure; cty?: Ref }) {
  const fp = fig ? refProfile(fig) : null, cp = cty ? refProfile(cty as never) : null
  const fe = fig ? ref2e('f', fig.id) : null, ce = cty ? ref2e('c', cty.id) : null
  const [all, setAll] = useState(false)
  const axes = AXES.filter((a) => a.kind === 'two-pole' && p.axes[a.id]?.score != null)
  return (
    <>
      {(all ? axes : axes.slice(0, 6)).map((a) => {
        const s = p.axes[a.id].score!
        const pctA = Math.round(((s + 2) / 4) * 100)
        const side = pctA >= 50 ? 0 : 1, strength = side === 0 ? pctA : 100 - pctA
        const word = strength >= 90 ? 'Very strong' : strength >= 75 ? 'Strong' : strength >= 60 ? 'Moderate' : 'Balanced'
        const mine = a.statements.filter((st) => p.answers?.[st.id] != null).sort((x, y) => Math.abs(p.answers![y.id] ?? 0) - Math.abs(p.answers![x.id] ?? 0)).slice(0, 2)
        const pos = (q: Profile | null) => { const v = q?.axes[a.id]?.score; return v == null ? null : 100 - Math.round(((v + 2) / 4) * 100) }
        const fpos = pos(fp), cpos = pos(cp)
        return (
          <div key={a.id} className="an-row">
            <div className="an-top"><h3>{a.name}</h3><span>{strength >= 60 ? `${a.poles![side]} · ${word}` : 'Balanced'}</span></div>
            <div className="an-track">
              <i className="an-mid" />
              {fpos != null && fe && <span className="an-mark" style={{ left: `${fpos}%` }} title={fe.name}><EntityImage e={fe} size={26} /></span>}
              {cpos != null && ce && <span className="an-mark" style={{ left: `${cpos}%` }} title={ce.name}><EntityImage e={ce} size={26} /></span>}
              <span className="an-you" style={{ left: `${100 - pctA}%` }}>You</span>
            </div>
            <div className="an-poles"><span className={side === 0 ? 'won' : ''}><AxisIcon id={a.id} side={0} size={18} /> {a.poles![0]}</span><span className={side === 1 ? 'won' : ''}>{a.poles![1]} <AxisIcon id={a.id} side={1} size={18} /></span></div>
            <p>
              {strength >= 60 ? <>You lean <b>{word.toLowerCase()}ly toward {a.poles![side].toLowerCase()}</b>{fe && fpos != null ? <>; {fe.name} stands {Math.abs(fpos - (100 - pctA)) < 12 ? 'right beside you' : fpos < 100 - pctA ? `further toward ${a.poles![0].toLowerCase()}` : `further toward ${a.poles![1].toLowerCase()}`}</> : null}.</> : <>You sit between {a.poles![0].toLowerCase()} and {a.poles![1].toLowerCase()}.</>}
              {mine.length > 0 && <> You {(p.answers![mine[0].id] ?? 0) > 0 ? 'agreed' : 'disagreed'} most strongly with “{mine[0].text}”{mine[1] ? <> and {(p.answers![mine[1].id] ?? 0) > 0 ? 'agreed' : 'disagreed'} with “{mine[1].text}”</> : null}.</>}
            </p>
          </div>
        )
      })}
      {!all && axes.length > 6 && <button className="btn-ghost more" onClick={() => setAll(true)}>Show all {axes.length} axes</button>}
    </>
  )
}

// ------------------------------------------------------------------ where you disagree with your figure
function Disagree({ p, fig }: { p: Profile; fig: Figure }) {
  const fp = refProfile(fig), fe = ref2e('f', fig.id)
  const LAB = ['Strongly disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly agree']
  const rows = AXES.flatMap((a) => a.statements.map((st) => ({ st, a, me: p.answers?.[st.id], them: fp.answers?.[st.id] })))
    .filter((r) => r.me != null && r.them != null).map((r) => ({ ...r, d: Math.abs(r.me! - r.them!) })).sort((a, b) => b.d - a.d).slice(0, 4)
  if (!rows.length || rows[0].d < 2) return <p className="muted">You agree with {fe.name} on almost everything you answered.</p>
  return (
    <div className="dg">
      <Link to={fe.url} className="dg-fig"><span className="tagw">One of your closest figures</span><EntityImage e={fe} size={260} /><b>{fe.name}</b></Link>
      <div className="dg-list">
        {rows.map((r) => (
          <div key={r.st.id} className="dg-row">
            <small>{r.a.name}</small>
            <p>“{r.st.text}”</p>
            <div className="dg-ans"><span><i className="me" /> You: {LAB[Math.round(r.me!) + 2]}</span><span><i className="them" /> {fe.name.split(' ').slice(-1)[0]}: {LAB[Math.round(r.them!) + 2]}</span></div>
            <div className="dg-track"><i style={{ left: `${((r.them! + 2) / 4) * 100}%` }} className="them" /><i style={{ left: `${((r.me! + 2) / 4) * 100}%` }} className="me" /></div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ ideal government
const SEATS: [string, string[] | null][] = [
  ['Head of government', null], ['Deputy', null], ['Economy', ['3', '10', '18', '21']], ['Foreign affairs', ['8', '9', '16']],
  ['Interior and security', ['14', '25', '26']], ['Defence', ['13']], ['Labour', ['18', '21', '19']], ['Culture and education', ['4', '6', '11', '17']],
  ['Environment', ['7', '12']], ['Justice', ['5', '25', '20']],
]
function Government({ p }: { p: Profile }) {
  const picks = useMemo(() => {
    const used = new Set<string>()
    const overall = closest(p, FIGURES, 12)
    return SEATS.map(([role, axes]) => {
      const cand = axes ? FIGURES.map((f) => ({ f, s: subSim(p, refProfile(f), axes) ?? 0 })).sort((a, b) => b.s - a.s) : overall.map((x) => ({ f: x.ref as Figure, s: x.sim }))
      const pick = cand.find((c) => !used.has(c.f.id))!
      used.add(pick.f.id)
      return { role, f: pick.f, s: pick.s }
    })
  }, [p])
  return (
    <div className="gov">
      <div className="gov-table"><span>Cabinet</span></div>
      {picks.map((x, k) => {
        const ang = (k / picks.length) * 2 * Math.PI - Math.PI / 2
        const e = ref2e('f', x.f.id)
        return (
          <Link key={x.role} to={e.url} className="gov-seat" style={{ left: `${50 + 41 * Math.cos(ang)}%`, top: `${50 + 41 * Math.sin(ang)}%`, animationDelay: `${k * 0.08}s` }}>
            <EntityImage e={e} size={58} />
            <small>{x.role}</small><b>{e.name}</b><em>{x.s}%</em>
          </Link>
        )
      })}
    </div>
  )
}

// ------------------------------------------------------------------ timeline
const ERAS: [string, number, number][] = [['Before 1789', -9999, 1788], ['1789–1870', 1789, 1870], ['1871–1917', 1871, 1917], ['1918–1945', 1918, 1945], ['1946–1991', 1946, 1991], ['Since 1992', 1992, 9999]]
function Timeline({ p }: { p: Profile }) {
  return (
    <div className="tline">
      {ERAS.map(([label, a, b]) => {
        // a figure belongs to the era in which they were active: birth year + 30
        const pool = FIGURES.filter((f) => { const y = startYear(f.years); return y != null && y + 30 >= a && y + 30 <= b })
        const best = closest(p, pool, 2)
        if (!best.length) return null
        return (
          <div key={label} className="tl-era">
            <div className="tl-dot"><b>{label}</b><small>{pool.length} figures</small></div>
            <div className="tl-figs">{best.map((x) => { const e = ref2e('f', x.ref.id); return <Link key={x.ref.id} to={e.url} className="tl-fig"><EntityImage e={e} size={44} /><div><b>{e.name}</b><small>{(x.ref as Figure).years} · {x.sim}%</small></div></Link> })}</div>
          </div>
        )
      })}
    </div>
  )
}

// ------------------------------------------------------------------ compare
function CompareBoxes({ code }: { code: string }) {
  const nav = useNavigate()
  const [name, setName] = useState(''), [link, setLink] = useState(''), [q, setQ] = useState(''), [pick, setPick] = useState('')
  const other = (() => { const m = link.match(/\/s\/([^?\s]+)/); return m ? decodeURIComponent(m[1]) : link.trim().match(/^[A-Za-z0-9_*-]{10,}$/) ? link.trim() : '' })()
  const hits = q.length < 2 ? [] : ENTITIES.filter((e) => e.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6)
  return (
    <div className="cmp">
      <div className="cmp-box">
        <div><span className="cmp-dots"><i /><i /></span><h3>Compare with someone else</h3><p>Paste a friend's result link and see, axis by axis, where you are close or far apart.</p></div>
        <div className="cmp-form">
          <label>Name<input placeholder="e.g. Aysel" value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>Result link<span className="cmp-paste"><input placeholder="Paste the link here" value={link} onChange={(e) => setLink(e.target.value)} />
            <button onClick={async () => { try { setLink(await navigator.clipboard.readText()) } catch { /* no clipboard access */ } }}>Paste</button></span></label>
          <button className="btn-dark wide" disabled={!other} onClick={() => nav(`/compare?ys=${code}&ys2=${encodeURIComponent(other)}&n2=${encodeURIComponent(name || 'Friend')}`)}>Compare <Icon name="arrow" size={18} /></button>
        </div>
      </div>
      <div className="cmp-box">
        <div><span className="cmp-dots"><i /><i /></span><h3>Compare with anyone on the site</h3><p>Pick a figure, party, country or ideology and see, axis by axis, where you agree.</p></div>
        <div className="cmp-form">
          <label>Figure, party, country or ideology<input placeholder="e.g. Rosa Luxemburg" value={q} onChange={(e) => { setQ(e.target.value); setPick('') }} /></label>
          {hits.length > 0 && !pick && <div className="cmp-hits">{hits.map((h) => <button key={h.key} onClick={() => { setPick(h.key); setQ(h.name) }}><EntityImage e={h} size={24} /> {h.name}</button>)}</div>}
          <button className="btn-dark wide" disabled={!pick} onClick={() => nav(`/compare?ys=${code}&e=${pick}`)}>View <Icon name="arrow" size={18} /></button>
        </div>
      </div>
    </div>
  )
}

// ------------------------------------------------------------------ page
export default function ResultView({ p, shown, sim, share, code, editTo, extra, title = 'Your ideological profile', name, onEdit, aset, onAnswers }:
  { p: Profile; shown: Ideology; sim: number; share: string; code: string; editTo: string; extra?: ReactNode; title?: string; name?: string; onEdit?: () => void; aset?: AnswerSet; onAnswers?: (a: AnswerSet) => void }) {
  const editLink = onEdit ? <button className="link" onClick={onEdit}>✎ Edit answers</button> : <Link to={editTo}>✎ Edit answers (retake)</Link>
  const sp = familyStyle(shown.family)
  const [aboutOpen, setAboutOpen] = useState(false)
  const close = closestIdeologies(p, 4).filter((c) => c.ideology.id !== shown.id).slice(0, 3)
  const far = closestIdeologies(p, IDEOLOGIES.length).at(-1)
  const fig = closest(p, FIGURES, 1)[0]?.ref as Figure | undefined
  const values = GROUPS.map((g) => { const l = lean(p, g); const w = l ? groupWord(g, (l.a / 100) * 4 - 2) : null; return { g, l, w } }).filter((v) => v.w)
  const disFig = useMemo(() => closest(p, FIGURES, 6).map((x) => x.ref as Figure).find((f) => {
    const q = refProfile(f)
    return Object.entries(p.answers ?? {}).some(([k, v]) => v != null && q.answers?.[k] != null && Math.abs(v - q.answers[k]!) >= 2)
  }) ?? fig, [p, fig])
  const cty = closest(p, COUNTRIES, 1)[0]?.ref
  const figSub = (r: Ref) => { const f = r as Figure; return `${f.role.split(/[,;]/)[0]} · ${f.years}` }
  const books = useMemo(() => {
    const all = allBooks()
    return closest(p, FIGURES, 25).map((x) => ({ x, b: all.find((b) => b.figures.includes(x.ref.id)) })).filter((y) => y.b).slice(0, 3)
  }, [p])
  return (
    <div className="rv" style={{ ['--sp' as string]: sp.c, ['--spbg' as string]: sp.bg }}>
      <div className="rv-main">
        <h1 className="display sm">{title.split(' ').slice(0, -1).join(' ')} <em>{title.split(' ').at(-1)}</em></h1>
        <div className="rv-hero">
          <div className="rv-hero-top"><div><Labels i={shown} /><h2>{name || shown.name}</h2></div><MatchRing pct={sim} colour={sp.c} size={112} /></div>
          <blockquote>{describe(shown.id)}</blockquote>
          <div className="rv-hero-actions">{onEdit && <button className="btn-ghost sm" onClick={onEdit}>✎ Edit answers</button>}</div>
          <button className="rv-about" onClick={() => setAboutOpen(!aboutOpen)}><Icon name="plus" size={14} /> About {shown.name}</button>
          {aboutOpen && <div className="rv-about-body"><p>{shown.family} · {shown.spectrum}. Represented today by {shown.panel || '—'}.</p><Link to={`/library/${shown.slug}`}>Open the full page on {shown.name} →</Link></div>}
        </div>
        {extra}

        <Box id="axes" title="Your 28 axes" aside={<p className="muted">Grouped under 12 themes; the theme score is the average of its axes.</p>}>
          <AxesBlock p={p} />
          <div className="rv-edit">{editLink}</div>
        </Box>

        {aset && <Box id="stands" title="Conflicts and issues"><StandsResult a={aset} onSave={onAnswers} /></Box>}

        <Box id="apart" title="What sets you apart"><Apart p={p} /></Box>
        <Box id="compass" title="Political compass"><Compass p={p} top={shown} /></Box>

        <Box id="figures" title="Figures closest to you">
          <Closest p={p} prefix="f" list={FIGURES} sub={figSub} tabs={[['All', () => true], ['Historical', (r) => !(r as Figure).modern], ['Living', (r) => !!(r as Figure).modern]]} />
          <h3 className="rv-sub">Your top eight</h3>
          <TopList p={p} prefix="f" list={FIGURES} sub={(r) => (r as Figure).role.split(/[,;]/)[0]} />
        </Box>

        <Box id="countries" title="Countries closest to you">
          <Closest p={p} prefix="c" list={COUNTRIES} sub={(r) => { const c = COUNTRIES.find((x) => x.id === r.id)!; return c.note ? `Government: ${c.note}` : 'Present-day country' }} />
        </Box>
        <Box id="map" title="Compatibility map"><WorldMap p={p} /></Box>

        <Box id="books" title="Further reading" aside={<p className="muted">One work by each of the figures closest to you.</p>}>
          <div className="rd">
            {books.map(({ x, b }, k) => {
              const e = ref2e('f', x.ref.id)
              return (
                <div key={x.ref.id} className={'rd-card' + (k === 0 ? ' first' : '')}>
                  <div className="rd-top"><strong>{String(k + 1).padStart(2, '0')}</strong><span className="pill soft">{x.sim}% compatible</span></div>
                  <Link to={e.url} className="rd-who"><EntityImage e={e} size={56} /><div><small>{k === 0 ? 'Closest to you' : 'Author'}</small><b>{e.name}</b></div></Link>
                  <h4><Icon name="book" size={18} /> {b!.title}</h4>
                  {b!.year && <small className="muted">{b!.year}</small>}
                  <a className={k === 0 ? 'btn-dark' : 'btn-ghost'} href={`https://openlibrary.org/search?q=${encodeURIComponent(`${b!.title} ${b!.author || e.name}`)}`} target="_blank" rel="noreferrer">Find a copy <Icon name="arrow" size={16} /></a>
                </div>
              )
            })}
          </div>
        </Box>

        <Box id="parties" title="Parties closest to you">
          <Closest p={p} prefix="p" list={PARTIES} sub={(r) => { const x = PARTIES.find((y) => y.id === r.id)!; return `${x.historical ? 'Historical party' : 'Party'} · ${x.country}` }}
            tabs={[['Active parties', (r) => !PARTIES.find((y) => y.id === r.id)!.historical], ['Historical parties', (r) => PARTIES.find((y) => y.id === r.id)!.historical]]} />
        </Box>

        <Box id="values" title="Your values">
          <div className="val-grid stagger-kids">
            {values.map(({ g, l, w }) => (
              <div key={g.id} className="val" style={{ ['--c' as string]: g.colours[l!.side] }}>
                <AxisIcon id={g.icons[l!.side][0]} side={g.icons[l!.side][1]} size={44} />
                <div><small>{GROUP_NAME[g.id]}</small><b>{w!.word}</b></div>
              </div>
            ))}
          </div>
        </Box>

        <Box id="ideologies" title="Other ideologies close to you">
          <div className="oi">
            {close.map((c) => { const s = familyStyle(c.ideology.family); return (
              <Link key={c.ideology.id} to={`/library/${c.ideology.slug}`} className="oi-card" style={{ background: s.bg, ['--sp' as string]: s.c }}>
                <Labels i={c.ideology} /><h3>{c.ideology.name}</h3><em>{c.sim}% match</em>
                <span className="cl-more"><Icon name="plus" size={14} /> Learn more about {c.ideology.name}</span>
              </Link>) })}
          </div>
          {far && <div className="oi-far"><small className="kick">The ideology furthest from you</small><Link to={`/library/${far.ideology.slug}`}><b>{far.ideology.name}</b></Link><span style={{ ['--sp' as string]: familyStyle(far.ideology.family).c }}><Labels i={far.ideology} soft /></span><em className="muted">{far.sim}%</em></div>}
        </Box>

        <Box id="analysis" title="Full analysis, axis by axis" aside={<div className="ap-legend">{fig && <span><EntityImage e={ref2e('f', fig.id)} size={18} /> {fig.name}</span>}{cty && <span><EntityImage e={ref2e('c', cty.id)} size={18} /> {cty.name}</span>}</div>}>
          <Analysis p={p} fig={fig} cty={cty} />
        </Box>
        {disFig && <Box id="disagree" title="Where you disagree most"><Disagree p={p} fig={disFig} /></Box>}
        <Box id="government" title="Your ideal government" aside={<p className="muted">Each seat goes to the figure closest to you on that area.</p>}><Government p={p} /></Box>
        <Box id="timeline" title="Your ideological timeline" aside={<p className="muted">The two figures closest to you in each era.</p>}><Timeline p={p} /></Box>
        <Box id="live" title="10 countries to live in"><TopList p={p} prefix="c" list={COUNTRIES} n={10} sub={(r) => COUNTRIES.find((x) => x.id === r.id)!.note || 'Present-day country'} /></Box>

        <Reveal as="section" id="card" className="rv-box rv-card">
          <h2>Your result card</h2>
          <Poster p={p} top={shown} title={shown.name} kicker={`${shown.family} · ${shown.spectrum}`} code={share} />
        </Reveal>

        <section id="compare"><CompareBoxes code={code} /></section>
        <p className="small muted rv-foot">Every section on this page is free. <Link to="/methodology">How it is all worked out →</Link> · <Link to={`/map?ys=${code}`}>See yourself on the map of ideologies</Link></p>
      </div>
      <Sidebar />
    </div>
  )
}
