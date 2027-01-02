import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { toPng } from 'html-to-image'
import QRCode from 'qrcode'
import type { AnswerSet, Ideology, Profile } from '../lib/types'
import { AXIS_BY_ID, closestIdeologies } from '../lib/scoring'
import { GROUPS, groupWord } from '../lib/groups'
import { COUNTRIES, FIGURES, PARTIES, closest, partyName, type Figure } from '../lib/refs'
import { ENTITY_BY_KEY } from '../lib/entities'
import { familyStyle } from '../lib/family'
import { AxisIcon, Flag } from '../components/ui'
import EntityImage from '../components/EntityImage'
import { Mark } from '../components/Sides'
import { TOPICS, sideOf } from '../lib/stances'
import { AXIS_ORDER, axisSide } from './AxisRows'
import { GROUP_NAME, compassPoint, lean } from './util'

const HOME = 'https://shamilismayil14-bit.github.io/testurideology/'
interface Props { p: Profile; top: Ideology; sim: number; code: string; n: number; aset?: AnswerSet }

const Block = ({ area, label, children }: { area: string; label: string; children: ReactNode }) => <div className="k-block" style={{ gridArea: area }}><h4>{label}</h4>{children}</div>

/** The picture people save: everything in the result on one sheet, wide (1600) or tall (1000). */
function Sheet({ p, top, sim, n, aset, qr, tall }: Omit<Props, 'code'> & { qr: string; tall?: boolean }) {
  const fam = familyStyle(top.family)
  const figs = closest(p, FIGURES, 6), f0 = figs[0] && ENTITY_BY_KEY[`f:${figs[0].ref.id}`]
  const ctry = closest(p, COUNTRIES, 5), party = closest(p, PARTIES.filter((x) => !x.historical), 5)
  const ideos = closestIdeologies(p, 5).filter((x) => x.ideology.id !== top.id).slice(0, 4)
  const vals = GROUPS.flatMap((g) => { const l = lean(p, g), w = l && groupWord(g, (l.a / 100) * 4 - 2); return l && w ? [{ g, l, w: w.word }] : [] })
  const sides = aset ? TOPICS.flatMap((t) => { const v = sideOf(aset, t); return v === undefined || Math.abs(v) < 0.05 ? [] : [{ t, s: v > 0 ? t.a : t.b, n: Math.round(Math.abs(v) * 50) }] }).slice(0, 24) : []
  const c = compassPoint(p)
  const list = (prefix: string, xs: { ref: { id: string; name: string }; sim: number }[]) => xs.map((x) => <div className="k-row" key={x.ref.id}><EntityImage e={ENTITY_BY_KEY[`${prefix}:${x.ref.id}`]} size={30} /><span>{prefix === 'p' ? partyName(x.ref) : x.ref.name}</span><b>{x.sim}%</b></div>)
  return (
    <div className={'k' + (tall ? ' tall' : '') + (sides.length ? '' : ' nosides')} style={{ ['--k' as string]: fam.c }}>
      <header>
        <div><small>testur<b>ideology</b></small><small>{n} statements · 28 axes</small></div>
        <div className="k-title"><span><Flag id={top.id} h={34} /> {top.family} · {top.spectrum}</span><h3>{top.name}</h3></div>
        <strong>{sim}%<small>match</small></strong>
      </header>
      <div className="k-body">
        {f0 && <div className="k-fig" style={{ gridArea: 'fig' }}><EntityImage e={f0} size={280} /><div><strong>{figs[0].sim}%</strong><small>Closest figure</small><b>{f0.name}</b><span>{(figs[0].ref as Figure).years}</span></div></div>}
        <Block area="axes" label="My 28 axes">
          <div className="k-axes">
            {AXIS_ORDER.map((id) => {
              const ax = AXIS_BY_ID[id], l = axisSide(p, id), pos = p.axes[id]?.position
              if (ax.kind === 'position') return <div key={id} className="k-ax"><AxisIcon id={id} size={20} /><span>{pos ? pos[0].toUpperCase() + pos.slice(1) : ax.name}</span><i /><b>{pos ? '' : '–'}</b></div>
              return (
                <div key={id} className="k-ax">
                  <AxisIcon id={id} side={l?.side ?? 0} size={20} /><span>{l ? (l.even ? ax.name : ax.poles![l.side]) : ax.name}</span>
                  <i>{l && <em style={{ width: `${l.pct - 50}%`, [l.side === 0 ? 'right' : 'left']: '50%', background: l.colour }} />}</i><b>{l ? (l.even ? '50%' : `${l.pct}%`) : '–'}</b>
                </div>
              )
            })}
          </div>
        </Block>
        <Block area="figs" label="Figures">{list('f', figs.slice(1))}</Block>
        <Block area="ctry" label="Countries">{list('c', ctry)}</Block>
        <Block area="party" label="Parties">{list('p', party)}</Block>
        <Block area="ideo" label="Other close ideologies">{ideos.map((x) => <div className="k-row" key={x.ideology.id}><Flag id={x.ideology.id} h={20} /><span>{x.ideology.name}</span><b>{x.sim}%</b></div>)}</Block>
        <Block area="vals" label="My values"><div className="k-vals">{vals.map(({ g, l, w }) => <div key={g.id} style={{ background: `color-mix(in srgb, ${g.colours[l.side]} 82%, #1a1a1a)` }}><small>{GROUP_NAME[g.id]}</small><b>{w}</b></div>)}</div></Block>
        <Block area="comp" label="Compass"><div className="k-comp"><span>Authoritarian</span><div><u>Left</u><div className="cp-grid"><i className="h" /><i className="v" /><em style={{ left: `${c.x}%`, top: `${c.y}%` }} /></div><u>Right</u></div><span>Libertarian</span></div></Block>
        {sides.length > 0 && <Block area="sides" label="Conflicts and issues"><div className="k-sides">{sides.map(({ t, s, n: m }) => <div key={t.id}><Mark s={s} /><span><small>{t.name}</small><b>{s.name}</b></span><em style={{ color: s.c }}>{m}%</em></div>)}</div></Block>}
      </div>
      <footer><div><b>Where do you stand? Take the test.</b><span>shamilismayil14-bit.github.io/testurideology</span></div>{qr && <img src={qr} alt="QR code to this result" />}</footer>
    </div>
  )
}

/** Shows a sheet shrunk to the space it gets; the saved picture is full size. */
function Scaled({ width, children, inner }: { width: number; children: ReactNode; inner: React.RefObject<HTMLDivElement | null> }) {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(0.3), [h, setH] = useState(0)
  useLayoutEffect(() => {
    const fit = () => { if (!box.current || !inner.current) return; const s = box.current.clientWidth / width; setK(s); setH(inner.current.offsetHeight * s) }
    fit()
    const ro = new ResizeObserver(fit)
    if (box.current) ro.observe(box.current)
    if (inner.current) ro.observe(inner.current)
    return () => ro.disconnect()
  }, [width, inner])
  return <div className="k-box" ref={box} style={{ height: h || undefined }}><div style={{ width, transform: `scale(${k})`, transformOrigin: '0 0' }}><div ref={inner}>{children}</div></div></div>
}

export default function ResultCard(props: Props) {
  const wide = useRef<HTMLDivElement>(null), tall = useRef<HTMLDivElement>(null)
  const [qr, setQr] = useState(''), [busy, setBusy] = useState(''), [copied, setCopied] = useState(false), [err, setErr] = useState('')
  const link = `${HOME}#/s/${props.code}`
  useEffect(() => { QRCode.toDataURL(link, { margin: 1, width: 360, errorCorrectionLevel: 'L' }).then(setQr).catch(() => setQr('')) }, [link])
  const file = async (kind: 'wide' | 'tall') => {
    const url = await toPng((kind === 'wide' ? wide : tall).current!, { pixelRatio: 1.5, cacheBust: true })
    return new File([await (await fetch(url)).blob()], `testurideology-${kind}.png`, { type: 'image/png' })
  }
  const run = async (name: string, job: () => Promise<void>) => { setBusy(name); setErr(''); try { await job() } catch (e) { if ((e as Error)?.name !== 'AbortError') setErr('The picture could not be made in this browser. Try a screenshot, or another browser.') } setBusy('') }
  const save = (kind: 'wide' | 'tall') => run(kind, async () => {
    const f = await file(kind), obj = URL.createObjectURL(f), a = document.createElement('a')
    a.href = obj; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(obj), 4000)
  })
  const share = () => run('share', async () => {
    const f = await file('tall')
    if (navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f], title: 'My testurideology result' }); else await navigator.share({ title: 'My testurideology result', url: link })
  })
  return (
    <>
      <div className="k-pair">
        <Scaled width={1000} inner={tall}><Sheet {...props} qr={qr} tall /></Scaled>
        <Scaled width={1600} inner={wide}><Sheet {...props} qr={qr} /></Scaled>
      </div>
      <div className="k-btns">
        <button className="btn-dark" disabled={!!busy} onClick={() => save('tall')}>{busy === 'tall' ? 'Making picture…' : 'Download tall'}</button>
        <button className="btn-dark" disabled={!!busy} onClick={() => save('wide')}>{busy === 'wide' ? 'Making picture…' : 'Download wide'}</button>
        {typeof navigator !== 'undefined' && !!navigator.share && <button className="btn-ghost" disabled={!!busy} onClick={share}>Share</button>}
        <button className="btn-ghost" onClick={async () => { try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { setErr('Copying is blocked in this browser.') } }}>{copied ? 'Copied ✓' : 'Copy link'}</button>
      </div>
      {err && <p className="small" role="alert">{err}</p>}
    </>
  )
}
