import { useMemo, useState } from 'react'
import JSZip from 'jszip'
import { FIGURES, PARTIES } from '../lib/refs'

/** Tool for the site owner: load a zip (or many images), say who each picture is, download a correctly named zip.
 * Everything happens in your own browser; nothing is uploaded. */
type Item = { file: string; url: string; blob: Blob; pick: string; time: number }

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

export default function PhotoHelper() {
  const [kind, setKind] = useState<'figures' | 'parties'>('figures')
  const [items, setItems] = useState<Item[]>([])
  const [busy, setBusy] = useState('')
  const options = useMemo(() => kind === 'figures'
    ? FIGURES.map((f) => ({ id: f.id, label: `${f.name} (${f.years})` }))
    : PARTIES.map((p) => ({ id: p.id, label: `${p.name} – ${p.country}` })).sort((a, b) => a.label.localeCompare(b.label)), [kind])

  const guess = (file: string) => {
    const n = norm(file.replace(/\.[^.]+$/, ''))
    if (options.some((o) => o.id === n.replace(/ /g, '-'))) return n.replace(/ /g, '-')
    let best = '', score = 0
    for (const o of options) {
      const words = norm(o.label.replace(/\(.*\)/, '')).split(' ').filter((w) => w.length > 2)
      const s = words.filter((w) => n.includes(w)).length / Math.max(1, words.length) + (n.includes(o.id) ? 1 : 0)
      if (s > score) { score = s; best = o.id }
    }
    return score >= 0.5 ? best : ''
  }

  const load = async (files: FileList | null) => {
    if (!files) return
    setBusy('Reading…')
    const out: Item[] = []
    for (const f of Array.from(files)) {
      if (/\.zip$/i.test(f.name)) {
        const z = await JSZip.loadAsync(f)
        for (const e of Object.values(z.files)) {
          if (e.dir || !/\.(jpe?g|png|webp|avif|gif|svg|jxl)$/i.test(e.name)) continue
          const blob = await e.async('blob')
          const name = e.name.split('/').pop()!
          out.push({ file: name, url: URL.createObjectURL(blob), blob, pick: '', time: e.date?.getTime() ?? 0 })
        }
      } else if (/^image\//.test(f.type) || /\.(jxl|avif)$/i.test(f.name)) out.push({ file: f.name, url: URL.createObjectURL(f), blob: f, pick: '', time: f.lastModified })
    }
    out.forEach((it) => { it.pick = guess(it.file) })
    out.sort((a, b) => a.time - b.time)
    setItems(out)
    setBusy('')
  }

  const toJpg = (it: Item) => new Promise<Blob>((res, rej) => {
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, 400 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * s); c.height = Math.round(img.height * s)
      const g = c.getContext('2d')!
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height)
      g.drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((b) => (b ? res(b) : rej(new Error('convert'))), kind === 'parties' ? 'image/png' : 'image/jpeg', 0.88)
    }
    img.onerror = () => rej(new Error('format'))
    img.src = it.url
  })

  // Pictures saved one by one while going down the list: name them in that order.
  // A picture whose file name already says who it is puts the counter back in step.
  const byOrder = () => {
    const ids = options.map((o) => o.id)
    const sorted = [...items].sort((a, b) => a.time - b.time)
    let k = 0
    const next = sorted.map((it) => {
      const g = guess(it.file)
      if (g) { k = ids.indexOf(g) + 1; return { ...it, pick: g } }
      const pick = ids[k] ?? ''
      k++
      return { ...it, pick }
    })
    setItems(next)
  }

  const download = async () => {
    setBusy('Making the zip…')
    const z = new JSZip()
    const failed: string[] = []
    for (const it of items.filter((x) => x.pick)) {
      try { z.file(`${it.pick}.${kind === 'parties' ? 'png' : 'jpg'}`, await toJpg(it)) } catch { failed.push(it.file) }
    }
    const blob = await z.generateAsync({ type: 'blob' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob); a.download = `${kind}.zip`
    document.body.appendChild(a); a.click(); a.remove()
    setBusy(failed.length ? `Done. These could not be read by your browser and were left out: ${failed.join(', ')}` : '')
  }

  const used = new Map<string, number>()
  items.forEach((x) => x.pick && used.set(x.pick, (used.get(x.pick) ?? 0) + 1))
  const done = items.filter((x) => x.pick).length
  const missing = options.filter((o) => !used.has(o.id))

  return (
    <div className="page">
      <h1>Picture helper</h1>
      <p className="lede">Load your zip (or pictures), say who each one is, then download a zip with the right names and upload it to <code>src/photos/</code> on GitHub. Everything stays in your browser.</p>
      <div className="filters">
        {(['figures', 'parties'] as const).map((k) => <button key={k} className={kind === k ? 'fbtn on' : 'fbtn'} onClick={() => { setKind(k); setItems([]) }}>{k === 'figures' ? 'Portraits of figures' : 'Party logos'}</button>)}
      </div>
      <p><input type="file" multiple accept=".zip,image/*" onChange={(e) => load(e.target.files)} /></p>
      {busy && <p><b>{busy}</b></p>}
      {items.length > 0 && (
        <>
          <p>{done} of {items.length} pictures named · {missing.length} {kind === 'figures' ? 'figures' : 'parties'} still without a picture.
            {[...used.values()].some((n) => n > 1) && <b className="warn"> Some names are used twice (shown in red).</b>}</p>
          <div className="row">
            {kind === 'figures' && <button className="btn" onClick={byOrder}>Name them in the order I saved them (list order)</button>}
            <button className="btn primary" onClick={download} disabled={!done}>⬇ Download {kind}.zip ({done} pictures)</button></div>
          <div className="ph-grid">
            {items.map((it, k) => (
              <div key={k} className={`ph-card ${it.pick ? 'ok' : ''} ${it.pick && (used.get(it.pick) ?? 0) > 1 ? 'dup' : ''}`}>
                <img src={it.url} alt="" loading="lazy" />
                <small>{it.file}</small>
                {it.pick && <b className="ph-who">{options.find((o) => o.id === it.pick)?.label}</b>}
                <select value={it.pick} onChange={(e) => setItems(items.map((x, j) => (j === k ? { ...x, pick: e.target.value } : x)))}>
                  <option value="">— who is this? —</option>
                  {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
                </select>
              </div>
            ))}
          </div>
          {missing.length > 0 && <details><summary>Still without a picture ({missing.length})</summary><p className="small">{missing.map((m) => m.label).join(' · ')}</p></details>}
        </>
      )}
    </div>
  )
}
