import { COUNTRIES, FIGURES, PARTIES } from './refs'

export const REGIONS = [
  { id: 'na', name: 'North America', about: 'United States and Canada', iso: 'us ca' },
  { id: 'la', name: 'Latin America', about: 'Mexico to Chile, with the Caribbean', iso: 'mx gt bz hn sv ni cr pa cu do ht jm tt bs bb gd lc vc ag kn dm gy sr co ve ec pe bo cl ar uy py br' },
  { id: 'we', name: 'Western Europe', about: 'Ireland to Austria', iso: 'gb ie fr de nl be lu ch at mc li' },
  { id: 'ne', name: 'Northern Europe', about: 'Nordic and Baltic countries', iso: 'dk se no fi is ee lv lt' },
  { id: 'se', name: 'Southern Europe', about: 'Portugal to Greece and Cyprus', iso: 'it es pt gr cy mt sm ad va' },
  { id: 'ee', name: 'Eastern Europe', about: 'Poland to Russia', iso: 'pl cz sk hu ro bg md ua by ru' },
  { id: 'bk', name: 'Balkans', about: 'Slovenia to Albania', iso: 'si hr ba rs me mk al xk' },
  { id: 'cc', name: 'Caucasus', about: 'Azerbaijan, Armenia, Georgia', iso: 'ge am az' },
  { id: 'ca', name: 'Central Asia', about: 'Kazakhstan to Afghanistan', iso: 'kz uz tm tj kg af mn' },
  { id: 'me', name: 'Middle East', about: 'Turkey to Iran and Yemen', iso: 'tr ir iq sy lb jo il ps sa ae qa kw bh om ye' },
  { id: 'nf', name: 'North Africa', about: 'Egypt to Mauritania', iso: 'eg ly tn dz ma sd mr' },
  { id: 'sf', name: 'Sub-Saharan Africa', about: 'Senegal to South Africa', iso: 'ng gh ke et za sd ss er dj so ug tz rw bi cd cg ga cm cf td gq st sn ml bf ne gn ci lr sl gm gw tg bj cv ao mz zm zw mw bw na ls sz mg mu sc km' },
  { id: 'sa', name: 'South Asia', about: 'Pakistan to Bangladesh and Sri Lanka', iso: 'in pk bd lk np bt mv' },
  { id: 'ea', name: 'East Asia', about: 'China, Japan, Korea, Taiwan', iso: 'cn kp jp kr tw' },
  { id: 'sx', name: 'Southeast Asia', about: 'Vietnam to Indonesia', iso: 'vn la kh th mm my sg id ph bn tl' },
  { id: 'oc', name: 'Oceania', about: 'Australia, New Zealand, the Pacific', iso: 'au nz pg fj sb vu ws to ki tv nr mh fm pw' },
]
export const REGION_IDS = REGIONS.map((r) => r.id)
export const regionName = (id: string) => REGIONS.find((r) => r.id === id)?.name ?? id
const BY_ISO: Record<string, string> = {}
for (const r of REGIONS) for (const c of r.iso.split(' ')) BY_ISO[c] ??= r.id
// names in the figures list that are not present-day country names
const OLD: Record<string, string> = { UK: 'gb', USSR: 'ru', 'West Germany': 'de', Savoy: 'it', 'Papal States': 'it', 'Vatican City': 'it', Yugoslavia: 'rs', England: 'gb', 'Poland–Lithuania': 'pl', Tibet: 'cn', Algeria: 'dz', Martinique: 'fr', Burkina: 'bf', 'Guinea-Bissau': 'gw', 'DR Congo': 'cd', Trinidad: 'tt', 'North Korea': 'kp', 'Czech Republic': 'cz', 'Cape Verde': 'cv' }
let byRef: Record<string, string[]> | null = null
/** Region of every country, party ("p:id") and figure ("f:id"), worked out on first use. */
function table() {
  if (byRef) return byRef
  const iso: Record<string, string> = { ...OLD }
  for (const c of COUNTRIES) iso[c.name] = c.id
  byRef = {}
  for (const c of COUNTRIES) byRef[`c:${c.id}`] = [BY_ISO[c.id]]
  for (const p of PARTIES) byRef[`p:${p.id}`] = [BY_ISO[{ su: 'ru', dd: 'de', ot: 'tr' }[p.iso.toLowerCase()] ?? p.iso.toLowerCase()]]
  for (const f of FIGURES) byRef[`f:${f.id}`] = [...new Set(f.country.split('/').map((x) => BY_ISO[iso[x.trim()]]).filter(Boolean))]
  return byRef
}
export const regionsOf = (key: string) => table()[key] ?? []
export const inRegions = (key: string, regions?: string[]) => !!regions?.length && regionsOf(key).some((r) => regions.includes(r))
