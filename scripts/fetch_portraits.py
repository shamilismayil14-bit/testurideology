#!/usr/bin/env python3
"""Download a portrait for every figure on the site that doesn't have one yet. Fast: about a minute.

How it works:
  1. reads the figures from src/data/refs.json and skips those that already have a picture
     (in src/photos/figures/ or inside a figures*.zip in the project);
  2. asks English Wikipedia for 50 figures at a time: the article's main picture (for people, their portrait);
  3. figures not found by name are looked up with a search, several at once;
  4. downloads the pictures (400 px wide) several at once into src/photos/figures/<figure-id>.jpg.

Writes src/photos/figures/credits.json (figure -> Wikipedia page and file) so the pictures can be credited,
and prints a list of what it matched so you can check for a wrong person.

Run from the project folder:   python scripts/fetch_portraits.py
Options:  --all          fetch again even for figures that already have a picture
          --only a,b,c   only these figure ids (e.g. --only trump,xi)
          --workers 6    downloads at the same time
Needs only Python 3.8+ (no extra packages).
"""
import argparse, json, pathlib, re, sys, time, urllib.parse, urllib.request, urllib.error, zipfile
from concurrent.futures import ThreadPoolExecutor

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'src/photos/figures'
API = 'https://en.wikipedia.org/w/api.php'
UA = 'testurideology-portrait-fetcher/1.0 (https://github.com/shamilismayil14-bit/testurideology) python-urllib'

# Names Wikipedia would read as someone else: figure id -> exact article title
TITLES = {
    'trump': 'Donald Trump', 'xi': 'Xi Jinping', 'tolam': 'Tô Lâm', 'martin': 'Micheál Martin',
    'macron': 'Emmanuel Macron', 'merz': 'Friedrich Merz', 'store': 'Jonas Gahr Støre', 'lwong': 'Lawrence Wong',
    'leejm': 'Lee Jae-myung', 'lai': 'Lai Ching-te', 'ndan': 'Nicușor Dan', 'trahman': 'Tarique Rahman',
    'marcosjr': 'Bongbong Marcos', 'kfujimori': 'Keiko Fujimori', 'delcy': 'Delcy Rodríguez',
    'mlepen': 'Marine Le Pen', 'davis': 'Angela Davis', 'butler': 'Judith Butler', 'klein': 'Naomi Klein',
    'cwest': 'Cornel West', 'wolff': 'Richard D. Wolff', 'piker': 'Hasan Piker',
    'popeleo': 'Pope Leo XIV', 'dalailama': '14th Dalai Lama', 'ivanishvili': 'Bidzina Ivanishvili',
    'grant': 'Ted Grant', 'haywood': 'Harry Haywood', 'sanders': 'Bernie Sanders', 'aoc': 'Alexandria Ocasio-Cortez',
    'mkhamenei': 'Mojtaba Khamenei', 'elmansouri': 'Fatima Ezzahra El Mansouri', 'espriella': 'Abelardo de la Espriella',
    'woods': 'Alan Woods (political theorist)', 'pendleton': 'Madeline Pendleton',
    'sankara': 'Thomas Sankara', 'nkrumah': 'Kwame Nkrumah', 'cabral': 'Amílcar Cabral', 'lumumba': 'Patrice Lumumba',
    'fanon': 'Frantz Fanon', 'mandela': 'Nelson Mandela', 'machel': 'Samora Machel', 'ransomekuti': 'Funmilayo Ransome-Kuti',
    'saadawi': 'Nawal El Saadawi', 'castro': 'Fidel Castro', 'allende': 'Salvador Allende', 'menchu': 'Rigoberta Menchú',
    'ho': 'Ho Chi Minh', 'ambedkar': 'B. R. Ambedkar', 'cjones': 'Claudia Jones', 'shakur': 'Assata Shakur',
    'hooks': 'Bell hooks', 'shiva': 'Vandana Shiva', 'milosevic': 'Slobodan Milošević',
}


def get(params, tries=4):
    url = API + '?' + urllib.parse.urlencode({**params, 'format': 'json', 'formatversion': 2})
    for k in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30) as r:
                return json.loads(r.read())
        except (urllib.error.HTTPError, urllib.error.URLError) as e:
            if k == tries - 1: raise
            time.sleep(2 ** k)


def have_pictures():
    names = {p.stem for p in OUT.glob('*.*') if p.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp')}
    for z in list(ROOT.glob('figures*.zip')) + list((ROOT / 'src').glob('figures*.zip')) + list((ROOT / 'src/photos').glob('figures*.zip')):
        try:
            names |= {pathlib.Path(n).stem for n in zipfile.ZipFile(z).namelist()}
        except zipfile.BadZipFile:
            pass
    return names


def lookup(titles):
    """Up to 50 titles in one request -> {asked title: (page title, description, image url, image file)}."""
    r = get({'action': 'query', 'titles': '|'.join(titles), 'redirects': 1, 'prop': 'pageimages|description|pageprops',
             'piprop': 'thumbnail|name', 'pithumbsize': 400, 'ppprop': 'disambiguation'})
    q = r.get('query', {})
    back = {}
    for step in q.get('normalized', []) + q.get('redirects', []):
        back[step['to']] = back.get(step['from'], step['from'])
    out = {}
    for p in q.get('pages', []):
        if p.get('missing') or 'disambiguation' in p.get('pageprops', {}): continue
        asked = back.get(p['title'], p['title'])
        img = p.get('pageimage') or ''
        if re.search(r'flag|logo|emblem|seal|coat_of_arms|\.svg$', img, re.I): img = ''  # an organisation's picture, not a person
        out[asked] = (p['title'], p.get('description', ''), p.get('thumbnail', {}).get('source') if img else None, img)
    return out


def search(fig):
    q = f'{fig["name"]} {fig.get("role", "")}'.strip()
    r = get({'action': 'query', 'list': 'search', 'srsearch': q, 'srlimit': 1})
    hits = r.get('query', {}).get('search', [])
    if not hits: return None
    found = lookup([hits[0]['title']])
    return next(iter(found.values()), None)


def download(job):
    fid, url = job
    for k in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60) as r:
                data = r.read()
            ext = '.png' if url.lower().endswith('.png') else '.jpg'
            for old in OUT.glob(fid + '.*'):
                if old.suffix.lower() in ('.jpg', '.jpeg', '.png', '.webp'): old.unlink()
            (OUT / (fid + ext)).write_bytes(data)
            return fid, None
        except Exception as e:  # retry, then report
            err = e
            time.sleep(2 ** k)
    return fid, str(err)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--all', action='store_true')
    ap.add_argument('--only')
    ap.add_argument('--workers', type=int, default=6)
    args = ap.parse_args()

    figs = json.load(open(ROOT / 'src/data/refs.json', encoding='utf-8'))['figures']
    if args.only:
        keep = {x.strip() for x in args.only.split(',')}
        figs = [f for f in figs if f['id'] in keep]
    elif not args.all:
        have = have_pictures()
        figs = [f for f in figs if f['id'] not in have]
    if not figs:
        print('Every figure already has a picture.'); return
    print(f'Looking up {len(figs)} figures…')
    OUT.mkdir(parents=True, exist_ok=True)

    title_of = {f['id']: TITLES.get(f['id'], f['name']) for f in figs}
    found = {}
    titles = list(dict.fromkeys(title_of.values()))
    for i in range(0, len(titles), 50):
        found.update(lookup(titles[i:i + 50]))
        time.sleep(0.3)
    hits = {f['id']: found.get(title_of[f['id']]) for f in figs}
    misses = [f for f in figs if not hits[f['id']] or not hits[f['id']][2]]
    if misses:
        print(f'Searching for {len(misses)} more…')
        with ThreadPoolExecutor(4) as ex:
            for f, h in zip(misses, ex.map(search, misses)):
                if h and h[2]: hits[f['id']] = h

    jobs = [(fid, h[2]) for fid, h in hits.items() if h and h[2]]
    print(f'Downloading {len(jobs)} pictures…')
    with ThreadPoolExecutor(args.workers) as ex:
        results = list(ex.map(download, jobs))
    failed = {fid: err for fid, err in results if err}

    cred_path = OUT / 'credits.json'
    credits = json.load(open(cred_path, encoding='utf-8')) if cred_path.exists() else {}
    name = {f['id']: f['name'] for f in figs}
    print('\nMatched (check that each is the right person):')
    for fid, h in sorted(hits.items(), key=lambda x: name[x[0]]):
        if not h or not h[2] or fid in failed: continue
        credits[fid] = {'page': 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(h[0].replace(' ', '_')), 'file': h[3]}
        print(f'  {name[fid]:32} -> {h[0]}  ({h[1]})')
    json.dump(credits, open(cred_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    missing = [name[f['id']] for f in figs if not hits[f['id']] or not hits[f['id']][2]] + [f'{name[k]} (download failed: {v})' for k, v in failed.items()]
    print(f'\nSaved {len(jobs) - len(failed)} pictures in src/photos/figures/')
    if missing:
        print(f'No picture found for {len(missing)}:')
        for m in missing: print('  -', m)
    print('\nIf one is the wrong person, delete its file (or run with --only <id> after fixing TITLES). Then commit and push.')


if __name__ == '__main__':
    main()
