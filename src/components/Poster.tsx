import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import QRCode from 'qrcode'
import type { Profile } from '../lib/types'
import type { Ideology } from '../lib/types'
import { pctFirstPole } from '../lib/scoring'
import { GROUPS, groupScore } from '../lib/groups'
import { COUNTRIES, FIGURES, PARTIES, closest } from '../lib/refs'
import { ENTITY_BY_KEY } from '../lib/entities'
import EntityImage from './EntityImage'
import { AxisIcon, AXIS_STYLE, Flag } from './ui'

const SITE = 'shamilismayil14-bit.github.io/testurideology'
const HOME = 'https://shamilismayil14-bit.github.io/testurideology/'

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
  useEffect(() => { QRCode.toDataURL(HOME, { margin: 1, width: 300, errorCorrectionLevel: 'M', color: { dark: '#111111', light: '#ffffff' } }).then(setQr).catch(() => setQr('')) }, [link])

  const base = top?.colour && top.colour.toUpperCase() !== '#FFFFFF' ? top.colour : '#4a4f5a'
  const bg = `linear-gradient(160deg, ${shade(base, 0.62)} 0%, ${shade(base, 0.38)} 100%)`
  const groups = GROUPS.map((g) => ({ g, s: groupScore(p, g) }))
  const figs = closest(p, FIGURES, 3)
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
        <div className="poster-stripe">{top && <Flag id={top.id} h={150} />}</div>
        <header className="poster-head"><b>testur<i>ideology</i></b><span className="poster-tag">MY RESULT</span></header>
        <div className="poster-kicker">{kicker}</div>
        <h2 className="poster-h">{title}</h2>
        {p.regime && <div className="poster-regime">Favours: <b>{p.regime}</b></div>}
        <div className="poster-card">
          <div className="poster-label">MY 11 AXES</div>
          <ul className="poster-groups">
            {groups.map(({ g, s }) => {
              const pa = s == null ? null : pctFirstPole(s)
              const col = AXIS_STYLE[g.icon]?.colour ?? '#fff'
              return (
                <li key={g.id}>
                  <span className={`pg-pole ${pa != null && pa >= 50 ? 'on' : ''}`}>{g.poles[0]}</span>
                  <span className="pg-bar" style={{ ['--c' as string]: col }}>
                    <AxisIcon id={g.icon} size={18} />
                    {pa != null && <><span className="pg-fill" style={{ width: `${pa}%` }} /><span className="pg-num">{pa >= 50 ? pa : 100 - pa}%</span></>}
                  </span>
                  <span className={`pg-pole r ${pa != null && pa < 50 ? 'on' : ''}`}>{g.poles[1]}</span>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="poster-grid">
          <div className="poster-card poster-hero">
            <div className="poster-label">MOST LIKE</div>
            <div className="poster-herorow">
              {f0 && <EntityImage e={f0} size={64} />}
              <div><div className="poster-name">{figs[0]?.ref.name}</div><div className="poster-sub">{figs[0]?.ref.years}</div></div>
              <div className="poster-big">{figs[0]?.sim ?? 0}%</div>
            </div>
            {figs.slice(1).map(({ ref: f, sim }) => (
              <div className="poster-row" key={f.id}><EntityImage e={ENTITY_BY_KEY[`f:${f.id}`]} size={30} /><span>{f.name}</span><b>{sim}%</b></div>
            ))}
          </div>
          <div className="poster-card">
            <div className="poster-label">COUNTRIES</div>
            {ctry.map(({ ref: c, sim }) => (
              <div className="poster-row" key={c.id}><EntityImage e={ENTITY_BY_KEY[`c:${c.id}`]} size={30} /><span>{c.name}</span><b>{sim}%</b></div>
            ))}
            <div className="poster-label" style={{ marginTop: 6 }}>PARTIES</div>
            {party.map(({ ref: x, sim }) => (
              <div className="poster-row" key={x.id}><EntityImage e={ENTITY_BY_KEY[`p:${x.id}`]} size={30} /><span>{x.name}</span><b>{sim}%</b></div>
            ))}
          </div>
        </div>
        <footer className="poster-foot">
          <div><div className="poster-label">FIND YOUR IDEOLOGY</div><div className="poster-url">{SITE}</div></div>
          {qr && <img src={qr} alt="QR code to the site" className="poster-qr" />}
        </footer>
      </div>
      <div className="row">
        <button className="btn primary" onClick={save} disabled={busy}>{busy ? 'Making image…' : 'Save or share this image'}</button>
        <button className="btn" onClick={() => navigator.clipboard?.writeText(link)}>Copy link to my result</button>
      </div>
    </div>
  )
}

