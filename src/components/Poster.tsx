import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import QRCode from 'qrcode'
import type { Profile } from '../lib/types'
import type { Ideology } from '../lib/types'
import { AXES, pctFirstPole } from '../lib/scoring'
import { COUNTRIES, FIGURES, PARTIES, closest } from '../lib/refs'
import { ENTITY_BY_KEY } from '../lib/entities'
import EntityImage from './EntityImage'
import { AxisIcon, AXIS_STYLE, Flag } from './ui'

const SITE = 'shamilismayil14-bit.github.io/testurideology'

function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c * k)))
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`
}

/** One-page summary of an axes result, 540 x 960 on screen, saved at 1080 x 1920. */
export default function Poster({ p, top, title, kicker, link }: { p: Profile; top: Ideology | null; title: string; kicker: string; link: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [qr, setQr] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { QRCode.toDataURL(link, { margin: 0, width: 220, color: { dark: '#ffffff', light: '#00000000' } }).then(setQr).catch(() => setQr('')) }, [link])

  const base = top?.colour && top.colour.toUpperCase() !== '#FFFFFF' ? top.colour : '#4a4f5a'
  const bg = `linear-gradient(160deg, ${shade(base, 0.62)} 0%, ${shade(base, 0.38)} 100%)`
  const axes = AXES.filter((a) => a.kind === 'two-pole' && p.axes[a.id].score != null)
    .map((a) => ({ a, s: p.axes[a.id].score! }))
    .sort((x, y) => Math.abs(y.s) - Math.abs(x.s))
    .slice(0, 12)
  const figs = closest(p, FIGURES, 4)
  const ctry = closest(p, COUNTRIES, 3)
  const party = closest(p, PARTIES.filter((x) => !x.historical), 3)

  const save = async () => {
    if (!ref.current) return
    setBusy(true)
    try {
      const url = await toPng(ref.current, { pixelRatio: 2, cacheBust: true })
      const blob = await (await fetch(url)).blob()
      const file = new File([blob], 'testurideology-result.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'My testurideology result' })
      else { const a = document.createElement('a'); a.href = url; a.download = file.name; a.click() }
    } catch { /* user cancelled share */ }
    setBusy(false)
  }

  const f0 = figs[0] && ENTITY_BY_KEY[`f:${figs[0].ref.id}`]
  return (
    <div className="poster-wrap">
      <div className="poster" ref={ref} style={{ background: bg }}>
        <div className="poster-circle" style={{ background: shade(base, 0.9) }} />
        <header className="poster-head"><b>testurideology</b><span className="poster-line" /><span className="poster-tag">MY RESULT</span></header>
        <div className="poster-kicker">{kicker}</div>
        <div className="poster-title">
          {top && <Flag id={top.id} h={44} />}
          <h2>{title}</h2>
        </div>
        {p.regime && <div className="poster-regime">Favours: {p.regime}</div>}
        <div className="poster-grid">
          <div className="poster-card poster-hero">
            {f0 && <EntityImage e={f0} size={110} />}
            <div className="poster-big">{figs[0]?.sim ?? 0}%</div>
            <div className="poster-label">MOST COMPATIBLE</div>
            <div className="poster-name">{figs[0]?.ref.name}</div>
            <div className="poster-sub">{figs[0]?.ref.role}</div>
          </div>
          <div className="poster-card">
            <div className="poster-label">YOUR STRONGEST AXES</div>
            <ul className="poster-axes">
              {axes.map(({ a, s }) => {
                const pa = pctFirstPole(s)
                const first = pa >= 50
                const pct = first ? pa : 100 - pa
                const col = AXIS_STYLE[a.id]?.colour ?? '#fff'
                return (
                  <li key={a.id}>
                    <AxisIcon id={a.id} size={22} />
                    <span className="pa-name">{first ? a.poles![0] : a.poles![1]}</span>
                    <span className="pa-bar"><span style={{ width: `${pct}%`, background: col }} /></span>
                    <span className="pa-pct" style={{ color: col }}>{pct}%</span>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
        <div className="poster-grid">
          <div className="poster-card">
            <div className="poster-label">OTHER PERSONALITIES</div>
            {figs.slice(1).map(({ ref: f, sim }) => (
              <div className="poster-row" key={f.id}><EntityImage e={ENTITY_BY_KEY[`f:${f.id}`]} size={34} /><span>{f.name}</span><b>{sim}%</b></div>
            ))}
          </div>
          <div className="poster-card">
            <div className="poster-label">NEARBY COUNTRIES</div>
            {ctry.map(({ ref: c, sim }) => (
              <div className="poster-row" key={c.id}><EntityImage e={ENTITY_BY_KEY[`c:${c.id}`]} size={34} /><span>{c.name}</span><b>{sim}%</b></div>
            ))}
          </div>
        </div>
        <div className="poster-card poster-parties">
          <div className="poster-label">CLOSEST PARTIES</div>
          {party.map(({ ref: x, sim }) => (
            <div className="poster-row" key={x.id}><EntityImage e={ENTITY_BY_KEY[`p:${x.id}`]} size={34} /><span>{x.name} <small>{x.country}</small></span><b>{sim}%</b></div>
          ))}
        </div>
        <footer className="poster-foot">
          <div><div className="poster-label">DISCOVER YOUR PROFILE</div><div className="poster-url">{SITE.toUpperCase()} ↗</div></div>
          {qr && <img src={qr} alt="" className="poster-qr" />}
        </footer>
      </div>
      <div className="row">
        <button className="btn primary" onClick={save} disabled={busy}>{busy ? 'Making image…' : 'Save or share this image'}</button>
        <button className="btn" onClick={() => navigator.clipboard?.writeText(link)}>Copy link to my result</button>
      </div>
    </div>
  )
}

