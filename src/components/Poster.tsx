import { useEffect, useRef, useState } from 'react'
import { toPng } from 'html-to-image'
import QRCode from 'qrcode'
import type { Ideology, Profile } from '../lib/types'
import { closestIdeologies, pctFirstPole } from '../lib/scoring'
import { GROUPS, epithet, groupScore } from '../lib/groups'
import { COUNTRIES, FIGURES, PARTIES, closest } from '../lib/refs'
import { ENTITY_BY_KEY } from '../lib/entities'
import { FAMILIES } from '../lib/content'
import EntityImage from './EntityImage'
import { AxisIcon, Flag } from './ui'

const HOME = 'https://shamilismayil14-bit.github.io/testurideology/'
const SITE = 'shamilismayil14-bit.github.io/testurideology'

function mix(hex: string, k: number, to = 0) {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.round(c * k + to * (1 - k))
  return `rgb(${f(n >> 16)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`
}

/** One-page summary of a result: 540 x 960 on screen, saved at 1080 x 1920. */
export default function Poster({ p, top, title, kicker, code }: { p: Profile; top: Ideology | null; title: string; kicker: string; code: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [qr, setQr] = useState('')
  const [busy, setBusy] = useState('')
  const [copied, setCopied] = useState(false)
  const link = `${HOME}#/s/${code}`
  useEffect(() => { QRCode.toDataURL(link, { margin: 1, width: 360, errorCorrectionLevel: 'L', color: { dark: '#111111', light: '#ffffff' } }).then(setQr).catch(() => setQr('')) }, [link])

  // background: the ideology's colour over its family's colour
  const fam = top ? FAMILIES[top.family] : null
  const ic = top?.colour && top.colour.toUpperCase() !== '#FFFFFF' ? top.colour : '#9C8A4E'
  const fc = fam && fam.colour.toUpperCase() !== '#FFFFFF' ? fam.colour : '#9C8A4E'
  const bg = `radial-gradient(120% 70% at 85% 0%, ${mix(ic, 0.95)} 0%, transparent 60%), linear-gradient(165deg, ${mix(fc, 0.75)} 0%, ${mix(fc, 0.32)} 100%)`
  const groups = GROUPS.map((g) => ({ g, s: groupScore(p, g) }))
  const words = epithet(p, 3)
  const ideos = closestIdeologies(p, 4).filter((x) => x.ideology.id !== top?.id).slice(0, 3)
  const figs = closest(p, FIGURES, 3)
  const ctry = closest(p, COUNTRIES, 3)
  const party = closest(p, PARTIES.filter((x) => !x.historical), 3)

  const makeImage = async () => {
    const url = await toPng(ref.current!, { pixelRatio: 2, cacheBust: true })
    const blob = await (await fetch(url)).blob()
    return { url, file: new File([blob], 'testurideology-result.png', { type: 'image/png' }) }
  }
  // Download always saves the file to the device
  const download = async () => {
    if (!ref.current) return
    setBusy('download')
    try {
      const { file } = await makeImage()
      const obj = URL.createObjectURL(file)
      const a = document.createElement('a')
      a.href = obj; a.download = file.name
      document.body.appendChild(a); a.click(); a.remove()
      setTimeout(() => URL.revokeObjectURL(obj), 4000)
    } catch { /* ignore */ }
    setBusy('')
  }
  // Share opens the phone's share menu (WhatsApp, Instagram…) where available
  const canShare = typeof navigator !== 'undefined' && !!navigator.share
  const share = async () => {
    if (!ref.current) return
    setBusy('share')
    try {
      const { file } = await makeImage()
      if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'My testurideology result' })
      else await navigator.share({ title: 'My testurideology result', url: link })
    } catch { /* cancelled */ }
    setBusy('')
  }
  const copy = async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* ignore */ } }

  const f0 = figs[0] && ENTITY_BY_KEY[`f:${figs[0].ref.id}`]
  return (
    <div className="poster-wrap">
      <div className="poster" ref={ref} style={{ background: bg }}>
        <div className="poster-stripe">{top && <Flag id={top.id} h={150} />}</div>
        <header className="poster-head"><b>testur<i>ideology</i></b><span className="poster-tag">MY RESULT</span></header>
        <div className="poster-kicker">{kicker}</div>
        <h2 className="poster-h">{title}</h2>
        {words.length > 0 && <div className="poster-epithet">the {words.join(' · ')}</div>}
        {p.regime && <div className="poster-regime">Favours: <b>{p.regime}</b></div>}

        <div className="poster-card">
          <div className="poster-label">MY {GROUPS.length} AXES</div>
          <ul className="poster-groups">
            {groups.map(({ g, s }) => {
              const pa = s == null ? null : pctFirstPole(s)
              const left = pa != null && pa >= 50
              return (
                <li key={g.id}>
                  <span className={`pg-pole ${left ? 'on' : ''}`}>{g.poles[0]}</span>
                  <span className="pg-bar">
                    {pa == null ? <span className="pg-empty">not answered</span> : <>
                      <span className="pg-a" style={{ width: `${pa}%`, background: g.colours[0] }} />
                      <span className="pg-b" style={{ width: `${100 - pa}%`, background: g.colours[1] }} />
                      <span className="pg-mid" />
                      <span className="pg-icon" style={{ left: `calc(${pa}% - 9px)` }}>{(() => { const [ax, sd] = g.icons[left ? 0 : 1]; return <AxisIcon id={ax} side={sd} size={18} /> })()}</span>
                      <span className="pg-num l">{pa}%</span><span className="pg-num r">{100 - pa}%</span>
                    </>}
                  </span>
                  <span className={`pg-pole r ${pa != null && !left ? 'on' : ''}`}>{g.poles[1]}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="poster-grid">
          <div className="poster-card">
            <div className="poster-label">MOST LIKE</div>
            <div className="poster-herorow">
              {f0 && <EntityImage e={f0} size={54} />}
              <div><div className="poster-name">{figs[0]?.ref.name}</div><div className="poster-sub">{figs[0]?.ref.years}</div></div>
              <div className="poster-big">{figs[0]?.sim ?? 0}%</div>
            </div>
            {figs.slice(1).map(({ ref: f, sim }) => (
              <div className="poster-row" key={f.id}><EntityImage e={ENTITY_BY_KEY[`f:${f.id}`]} size={28} /><span>{f.name}</span><b>{sim}%</b></div>
            ))}
          </div>
          <div className="poster-card">
            <div className="poster-label">ALSO CLOSE TO</div>
            {ideos.map(({ ideology: i, sim }) => (
              <div className="poster-row" key={i.id}><Flag id={i.id} h={20} /><span>{i.name}</span><b>{sim}%</b></div>
            ))}
          </div>
        </div>
        <div className="poster-grid">
          <div className="poster-card">
            <div className="poster-label">COUNTRIES</div>
            {ctry.map(({ ref: c, sim }) => (
              <div className="poster-row" key={c.id}><EntityImage e={ENTITY_BY_KEY[`c:${c.id}`]} size={28} /><span>{c.name}</span><b>{sim}%</b></div>
            ))}
          </div>
          <div className="poster-card">
            <div className="poster-label">PARTIES</div>
            {party.map(({ ref: x, sim }) => (
              <div className="poster-row" key={x.id}><EntityImage e={ENTITY_BY_KEY[`p:${x.id}`]} size={28} /><span>{x.name}</span><b>{sim}%</b></div>
            ))}
          </div>
        </div>
        <footer className="poster-foot">
          <div><div className="poster-label">SCAN TO SEE THIS RESULT</div><div className="poster-url">{SITE}</div></div>
          {qr && <img src={qr} alt="QR code to this result" className="poster-qr" />}
        </footer>
      </div>
      <div className="row">
        <button className="btn primary" onClick={download} disabled={!!busy}>{busy === 'download' ? 'Making image…' : '⬇ Download image'}</button>
        {canShare && <button className="btn" onClick={share} disabled={!!busy}>{busy === 'share' ? 'Making image…' : 'Share'}</button>}
        <button className="btn" onClick={copy}>{copied ? 'Copied ✓' : 'Copy link to my result'}</button>
      </div>
    </div>
  )
}
