import { FAMILIES } from '../lib/content'
import type { Ideology } from '../lib/types'

/** An ideology's family first, then its place on the spectrum as a quieter second label. */
export default function Labels({ i }: { i: Pick<Ideology, 'family' | 'spectrum'>; soft?: boolean }) {
  const fam = FAMILIES[i.family]
  return (
    <span className="labels">
      {fam && <span className="pill fam" style={{ background: fam.colour, color: fam.ink, borderColor: fam.colour === '#FFFFFF' ? '#cbbf9a' : fam.colour }}>{i.family}</span>}
      <span className="lab-sp">{i.spectrum}</span>
    </span>
  )
}
