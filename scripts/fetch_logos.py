#!/usr/bin/env python3
"""Download an official logo for every party on the site.

For each party in src/data/refs.json:
  1. find its English Wikipedia article (a fixed title from TITLES, else search "<party name> <country>")
     and the article's Wikidata item, which must be a party from the right country;
  2. take the Wikidata 'logo image' (P154) if there is one;
  3. otherwise the 'logo' in the article's infobox;
  4. otherwise the article's main image (only if it looks like a logo or emblem,
     so a photo of a party leader is not used by mistake).

Writes:
  src/photos/parties/images/<party-id>.<ext>   the logos (PNG thumbnails, 400 px wide)
  src/photos/parties/logos.json                "Party name (Country)" -> {file, id, source, page}
and prints every party it could not find a logo for.

Run from the project folder:   python3 scripts/fetch_logos.py
Options:  --only AZ,TR   only these countries      --force   download again even if the file exists
          --delay 1.0    seconds between requests  --include-photos   also accept non-logo main images
          --ids us-gop,au-alp   only fetch these parties again
          --recheck      check every logo already downloaded came from a party of the right country,
                         and fetch it again if not
Needs only Python 3.8+ (no extra packages).
"""
import argparse, json, pathlib, re, sys, time, urllib.parse, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'src/photos/parties'
IMG = OUT / 'images'
UA = 'testurideology-logo-fetcher/1.0 (https://shamilismayil14-bit.github.io/testurideology/; https://github.com/shamilismayil14-bit/testurideology) python-urllib'
WIKI = 'https://en.wikipedia.org/w/api.php'
WD = 'https://www.wikidata.org/w/api.php'
FILEPATH = 'https://en.wikipedia.org/wiki/Special:FilePath/'  # finds Commons files and English Wikipedia's own
# files that are not logos even when Wikidata lists them (election maps, photos of results)
NOT_LOGO = re.compile(r'election|results|council|map|tropenmuseum|parliament|\bseats?\b|commons-logo|wiki|portal|ambox', re.I)
LOGO_WORDS = re.compile(r'logo|emblem|symbol|flag|insignia|seal|badge|wordmark|banner', re.I)

args = None

# Parties the search gets wrong: party id -> exact English Wikipedia title
TITLES = {
    'gb-con': 'Conservative Party (UK)',
    'gb-ld': 'Liberal Democrats (UK)',
    'gb-grn': 'Green Party of England and Wales',
    'ie-sf': 'Sinn Féin',
    'be-mr': 'Mouvement Réformateur',
    'pl-pis': 'Law and Justice',
    'ph-lakas': 'Lakas–CMD',
    'ph-lp': 'Liberal Party (Philippines)',
    'it-pci': 'Italian Communist Party',
    'us-gop': 'Republican Party (United States)',
    'ca-lpc': 'Liberal Party of Canada',
    'br-uni-o': 'União Brasil',
    'br-psd': 'Social Democratic Party (Brazil, 2011)',
    've-psuv': 'United Socialist Party of Venezuela',
    'it-fi': 'Forza Italia (2013)',
    'at-vp': "Austrian People's Party",
    'pl-kon': 'Confederation Liberty and Independence',
    'gr-kke': 'Communist Party of Greece',
    'ru-kprf': 'Communist Party of the Russian Federation',
    'ru-ldpr': 'Liberal Democratic Party of Russia',
    'rs-sps': 'Socialist Party of Serbia',
    'in-bjp': 'Bharatiya Janata Party',
    'in-aitc': 'All India Trinamool Congress',
    'in-dmk': 'Dravida Munnetra Kazhagam',
    'in-cpi-m': 'Communist Party of India (Marxist)',
    'pk-pml-n': 'Pakistan Muslim League (N)',
    'pk-pti': 'Pakistan Tehreek-e-Insaf',
    'bd-bnp': 'Bangladesh Nationalist Party',
    'kr-dpk': 'Democratic Party of Korea',
    'kr-rkp': 'Rebuilding Korea Party',
    'vn-cpv': 'Communist Party of Vietnam',
    'cn-cpc': 'Chinese Communist Party',
    'au-alp': 'Australian Labor Party',
    'au-lpa': 'Liberal Party of Australia',
    'nz-act': 'ACT New Zealand',
    'nz-nzf': 'New Zealand First',
    'za-da': 'Democratic Alliance (South Africa)',
    'su-cpsu': 'Communist Party of the Soviet Union',
    'de-nsdap': 'Nazi Party',
    'dd-sed': 'Socialist Unity Party of Germany',
    'ir-tudeh': 'Tudeh Party of Iran',
    'ar-pp-1946': 'Peronist Party',
    'id-pki': 'Communist Party of Indonesia',
    'cn-kmt-1928': 'Kuomintang',
    'se-s': 'Swedish Social Democratic Party',
}


def get(url, params=None, binary=False, tries=4):
    """GET with a proper User-Agent, a pause before every request, and backoff on 429/5xx."""
    if params:
        url += '?' + urllib.parse.urlencode(params)
    for attempt in range(tries):
        time.sleep(args.delay * (1 if attempt == 0 else 2 ** attempt))
        req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': '*/*'})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                data = r.read()
                return (data, r.headers.get('Content-Type', '')) if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503, 504) and attempt < tries - 1:
                wait = int(e.headers.get('Retry-After') or 0)
                if wait: time.sleep(min(wait, 60))
                continue
            raise
        except urllib.error.URLError:
            if attempt < tries - 1: continue
            raise


def article(title):
    p = get(WIKI, {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'pageprops', 'ppprop': 'wikibase_item', 'redirects': 1})
    page = next(iter(p['query']['pages'].values()))
    return page.get('title'), page.get('pageprops', {}).get('wikibase_item')


_iso = {}
def countries_of(qid):
    """ISO codes of the item's countries (P17), e.g. {'GB'}; empty if Wikidata gives none."""
    r = get(WD, {'action': 'wbgetclaims', 'format': 'json', 'entity': qid, 'property': 'P17'})
    out = set()
    for c in r.get('claims', {}).get('P17', []):
        cq = c['mainsnak'].get('datavalue', {}).get('value', {}).get('id')
        if not cq: continue
        if cq not in _iso:
            rr = get(WD, {'action': 'wbgetclaims', 'format': 'json', 'entity': cq, 'property': 'P297'})
            vals = [x['mainsnak'].get('datavalue', {}).get('value') for x in rr.get('claims', {}).get('P297', [])]
            _iso[cq] = vals[0] if vals else None
        if _iso[cq]: out.add(_iso[cq].upper())
    return out


def right_country(party, qid):
    iso = (party.get('iso') or '').upper()
    if len(iso) != 2: return True           # historical state without a modern code: cannot check
    got = countries_of(qid)
    return not got or iso in got or (iso == 'GB' and 'UK' in got)


def find_article(party):
    """Best English Wikipedia article for the party -> (title, wikidata id) or (None, None)."""
    if party['id'] in TITLES:
        return article(TITLES[party['id']])
    country = party['country']
    queries = [f'{party["name"]} {country} party', f'{party["name"]} {country}', party['name']]
    for q in queries:
        r = get(WIKI, {'action': 'query', 'format': 'json', 'list': 'search', 'srsearch': q, 'srlimit': 5})
        name = re.sub(r'\s*\(.*?\)', '', party['name']).lower()
        hits = sorted(r.get('query', {}).get('search', []), key=lambda h: name not in h['title'].lower())
        for hit in hits:
            title = hit['title']
            t, qid = article(title)
            if qid and is_party(qid) and right_country(party, qid):
                return t, qid
    return None, None


def is_party(qid):
    """True if the Wikidata item is a political party (instance of / subclass chain of Q7278) or an alliance."""
    r = get(WD, {'action': 'wbgetclaims', 'format': 'json', 'entity': qid, 'property': 'P31'})
    kinds = {c['mainsnak'].get('datavalue', {}).get('value', {}).get('id') for c in r.get('claims', {}).get('P31', [])}
    PARTYISH = {'Q7278', 'Q1393724', 'Q2742167', 'Q6138528', 'Q388602', 'Q2738074', 'Q1189154', 'Q13406463', 'Q24649',
                'Q17149090', 'Q43229', 'Q1194093'}  # party, political alliance, parliamentary group, coalition, ...
    return bool(kinds & PARTYISH) or any(k and k.startswith('Q') for k in kinds) and party_by_label(kinds)


def party_by_label(kinds):
    # accept items whose instance-of label contains "party" (e.g. "communist party", "political party in X")
    ids = '|'.join(k for k in kinds if k)
    if not ids: return False
    r = get(WD, {'action': 'wbgetentities', 'format': 'json', 'ids': ids, 'props': 'labels', 'languages': 'en'})
    labels = [e.get('labels', {}).get('en', {}).get('value', '') for e in r.get('entities', {}).values()]
    return any(re.search(r'party|alliance|coalition|front|movement|bloc|union', l, re.I) for l in labels)


def wikidata_logo(qid):
    r = get(WD, {'action': 'wbgetclaims', 'format': 'json', 'entity': qid, 'property': 'P154'})
    claims = r.get('claims', {}).get('P154', [])
    # prefer the 'preferred' rank, then the most recent
    claims.sort(key=lambda c: c.get('rank') != 'preferred')
    for c in claims:
        v = c['mainsnak'].get('datavalue', {}).get('value')
        if v and not NOT_LOGO.search(v): return v
    return None


def infobox_logo(title):
    """The 'logo' (or 'flag'/'symbol') file named in the article's infobox."""
    r = get(WIKI, {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'revisions', 'rvprop': 'content',
                   'rvslots': 'main', 'rvsection': 0, 'redirects': 1, 'formatversion': 2})
    pages = r.get('query', {}).get('pages', [])
    if not pages or 'revisions' not in pages[0]: return None
    text = pages[0]['revisions'][0]['slots']['main']['content']
    for field in ('logo', 'party_logo', 'symbol', 'flag'):
        m = re.search(r'\|\s*' + field + r'\s*=\s*(?:\[\[)?(?:File:|Image:)?([^|\]\n}<]+\.(?:svg|png|jpe?g|gif|webp))', text, re.I)
        if m and not NOT_LOGO.search(m.group(1)): return m.group(1).strip()
    # last try: a file on the page with "logo" in its name
    r = get(WIKI, {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'images', 'imlimit': 100, 'redirects': 1})
    page = next(iter(r['query']['pages'].values()))
    for im in page.get('images', []):
        name = im['title'].split(':', 1)[-1]
        if re.search(r'logo', name, re.I) and not NOT_LOGO.search(name): return name
    return None


def wikipedia_main_image(title):
    r = get(WIKI, {'action': 'query', 'format': 'json', 'titles': title, 'prop': 'pageimages', 'piprop': 'name|original'})
    page = next(iter(r['query']['pages'].values()))
    name = page.get('pageimage')
    if not name: return None
    if not args.include_photos and not (LOGO_WORDS.search(name) or name.lower().endswith('.svg')):
        return None  # probably a photo (leader, rally, building), not a logo
    return name


def download(filename, dest_stem):
    """Fetch a Commons/Wikipedia file as a 400 px PNG thumbnail (SVGs are rendered to PNG)."""
    url = FILEPATH + urllib.parse.quote(filename.replace(' ', '_')) + '?width=400'
    data, ctype = get(url, binary=True)
    ext = {'image/png': 'png', 'image/jpeg': 'jpg', 'image/gif': 'gif', 'image/webp': 'webp', 'image/svg+xml': 'svg'}.get(ctype.split(';')[0], 'png')
    for old in IMG.glob(dest_stem + '.*'):
        old.unlink()
    path = IMG / f'{dest_stem}.{ext}'
    path.write_bytes(data)
    return path


def main():
    global args
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--only', help='comma-separated country codes, e.g. AZ,TR,GB')
    ap.add_argument('--force', action='store_true')
    ap.add_argument('--delay', type=float, default=1.0)
    ap.add_argument('--include-photos', action='store_true')
    ap.add_argument('--recheck', action='store_true')
    ap.add_argument('--ids', help='comma-separated party ids to fetch again, e.g. us-gop,au-alp')
    args = ap.parse_args()

    parties = json.load(open(ROOT / 'src/data/refs.json', encoding='utf-8'))['parties']
    if args.only:
        keep = {c.strip().upper() for c in args.only.split(',')}
        parties = [p for p in parties if p['iso'] in keep]
    if args.ids:
        keep = {i.strip() for i in args.ids.split(',')}
        parties = [p for p in parties if p['id'] in keep]
        args.force = True
    IMG.mkdir(parents=True, exist_ok=True)
    map_path = OUT / 'logos.json'
    logos = json.load(open(map_path, encoding='utf-8')) if map_path.exists() else {}
    missing = []

    for n, p in enumerate(parties, 1):
        key = f'{p["name"]} ({p["country"]})'
        have = logos.get(key)
        if have and not args.force and (OUT / have['file']).exists():
            wrong = args.recheck and (p['id'] in TITLES and TITLES[p['id']] != urllib.parse.unquote(have['page'].rsplit('/', 1)[-1]).replace('_', ' ')
                                      or NOT_LOGO.search(have.get('commons_file', ''))
                                      or have.get('wikidata') and not right_country(p, have['wikidata']))
            if not wrong:
                print(f'[{n}/{len(parties)}] {key}: already have it')
                continue
            print(f'[{n}/{len(parties)}] {key}: came from the wrong page ({have["page"]}), fetching again')
        try:
            title, qid = find_article(p)
            if not qid:
                missing.append((key, 'no Wikipedia/Wikidata article found')); print(f'[{n}/{len(parties)}] {key}: NOT FOUND'); continue
            file, source = wikidata_logo(qid), 'wikidata P154'
            if not file:
                file, source = infobox_logo(title), 'wikipedia infobox logo'
            if not file:
                file, source = wikipedia_main_image(title), 'wikipedia main image'
            if not file:
                if have:  # the old one was wrong: drop it rather than keep a wrong logo
                    (OUT / have['file']).unlink(missing_ok=True); logos.pop(key, None)
                missing.append((key, f'no logo on {title} ({qid})')); print(f'[{n}/{len(parties)}] {key}: no logo ({title})'); continue
            path = download(file, p['id'])
            logos[key] = {'file': str(path.relative_to(OUT)).replace('\\', '/'), 'id': p['id'], 'source': source,
                          'page': f'https://en.wikipedia.org/wiki/{urllib.parse.quote(title.replace(" ", "_"))}', 'wikidata': qid, 'commons_file': file}
            print(f'[{n}/{len(parties)}] {key}: {source} -> {path.name}  ({title})')
        except Exception as e:  # keep going; report at the end
            missing.append((key, f'error: {e}')); print(f'[{n}/{len(parties)}] {key}: ERROR {e}')
        json.dump(logos, open(map_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)  # save as we go

    print(f'\nSaved {len(logos)} logos; mapping in {map_path.relative_to(ROOT)}')
    if missing:
        print(f'\nNo logo found for {len(missing)} parties:')
        for k, why in missing: print(f'  - {k}: {why}')
    print('\nCheck a few: each entry in logos.json has the Wikipedia page it came from. Then commit and push the new files.')


if __name__ == '__main__':
    main()
