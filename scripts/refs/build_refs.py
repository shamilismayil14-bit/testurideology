"""Build reference profiles -> src/data/refs.json (+ review workbook).

Run from the repo root:  python3 scripts/refs/build_refs.py [workbook.xlsx]
Answers are stored as one character per statement, in axes.json order:
'0'..'4' = -2..+2, '_' = don't know.
"""
import json, re, sys, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from common import ROOT, STATEMENTS, TEXT, IDEOS, build, parse_facts
from countries_law import C
from figures import F
from parties import P, HIST_COUNTRY
from modern import M
from key_answers import K as KEY_ROWS, KEY as KEY_STATEMENTS
from split_refs import COUNTRY as C_SPLIT, PARTY as P_SPLIT
from party_key import LEADER as P_LEADER, ROWS as P_ROWS


def enc(ans):
    return ''.join('_' if ans.get(s) is None else str(ans[s] + 2) for s in STATEMENTS)


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


countries = []
for iso, (name, base, facts, ov, note) in C.items():
    extra, extra_ov = C_SPLIT.get(iso, ('', {}))
    ans = build(base, (facts + ' ' + extra).strip(), {**ov, **extra_ov})
    countries.append(dict(id=iso.lower(), iso=iso, name=name, base=base, note=note, a=enc(ans), _ans=ans, _facts=facts))

cname = {iso: v[0] for iso, v in C.items()} | HIST_COUNTRY
parties = []
ids = set()
for iso, name, short, base, facts, ov, note in P:
    hist = bool(re.fullmatch(r'\d{4}', note))
    ans = build(base, facts, ov, active_until=int(note) if hist else None)
    pid = f'{iso.lower()}-{slug(short)}'
    assert pid not in ids, pid
    row = P_ROWS.get(pid) or KEY_ROWS.get(P_LEADER.get(pid, ''), '')
    for sid, ch in zip(KEY_STATEMENTS, row.replace(' ', '')):
        if ch != '.': ans[sid] = int(ch) - 2
    for k, v in P_SPLIT.get(pid, {}).items(): ans[k] = v
    ids.add(pid)
    parties.append(dict(id=pid, iso=iso, country=cname[iso], name=name, short=short, base=base, historical=hist,
                        note='' if hist else note, a=enc(ans), _ans=ans))

figures = []
seen_ideos = set()
for fid, name, years, country, role, base, until, ov, src in F:
    ans = build(base, '', ov, active_until=until)
    figures.append(dict(id=fid, name=name, years=years, country=country, role=role, base=base.split(':')[0], src=src, a=enc(ans), _ans=ans))
    seen_ideos.add(base.split(':')[0].split(',')[0])
missing = [i['name'] for i in IDEOS.values() if i['id'] not in seen_ideos]
assert not missing, f'ideologies without a figure: {missing}'

# modern figures: from their party's answers ('party:<id>') or an ideology blend, then their own overrides
party_by_id = {p['id']: p for p in parties}
fids = {f['id'] for f in figures}
for fid, name, years, country, role, base, ov, src in M:
    assert fid not in fids, fid
    fids.add(fid)
    if base.startswith('party:'):
        pt = party_by_id[base[6:]]
        ans = dict(pt['_ans'])
        for k, v in ov.items(): ans[k] = v
        ibase = pt['base'].split(',')[0].split(':')[0]
    else:
        ans = build(base, '', ov, active_until=None)
        ibase = base.split(',')[0].split(':')[0]
    figures.append(dict(id=fid, name=name, years=years, country=country, role=role, base=ibase, src=src, modern=True, **({'party': base[6:]} if base.startswith('party:') else {}), a=enc(ans), _ans=ans))

assert set(C_SPLIT) <= set(C) and set(P_SPLIT) <= ids, 'unknown id in split_refs.py'

# each figure's own answers on the 42 statements that separate ideologies most (scripts/refs/key_answers.py)
assert set(KEY_STATEMENTS) <= set(STATEMENTS)
for f in figures:
    row = KEY_ROWS.get(f['id'], '').replace(' ', '')
    for sid, ch in zip(KEY_STATEMENTS, row):
        if ch != '.': f['_ans'][sid] = int(ch) - 2
    f['a'] = enc(f['_ans'])
no_key = [f['id'] for f in figures if f['id'] not in KEY_ROWS]
if no_key: print('figures without key answers:', ', '.join(no_key))

out = dict(statements=STATEMENTS,
           countries=[{k: v for k, v in c.items() if not k.startswith('_')} for c in countries],
           parties=[{k: v for k, v in p.items() if not k.startswith('_')} for p in parties],
           figures=[{k: v for k, v in f.items() if not k.startswith('_')} for f in figures])
(ROOT / 'src/data/refs.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')))
print(f'{len(countries)} countries, {len(parties)} parties ({sum(p["historical"] for p in parties)} historical), {len(figures)} figures')

# ---------------- review workbook
if len(sys.argv) > 1:
    from openpyxl import Workbook
    from openpyxl.styles import Font, Alignment, PatternFill
    from openpyxl.utils import get_column_letter
    wb = Workbook()
    rm = wb.active; rm.title = 'Read me'
    for line in [
        'Reference profiles: scoring workbook v1 (countries, parties, historical figures)',
        'Same 221 statements and the same −2…+2 scale as the ideology workbook (v9). Blank = don\'t know (not counted).',
        'How the answers were set:',
        '1. Each row starts from the ideology (or weighted mix of ideologies) that best describes it, column "Base".',
        '2. Countries are scored on LAW ONLY: the base is the principles the constitution itself declares, and the Facts column sets answers from the constitution and laws in force in December 2026 (system of government, monarchy, same-sex marriage, abortion, death penalty in law, state religion, conscription, media and extremism laws, migration, trade…). How governments behave in practice is not scored, EXCEPT for countries where the constitution and actual rule are far apart (Russia, Belarus, Azerbaijan, Central Asia, Turkey, Egypt, Tunisia, El Salvador, several African presidencies, Cambodia, Singapore): those are scored on practice, read from a Marxist-Leninist perspective (capitalist states run by a narrow ruling group). Their Legal form column says so.',
        '3. Parties: the same, from the party\'s current programme (rule 5b: programme first, then votes and actions in government where they differ).',
        '4. Figures: their ideology\'s row, then their own writings and actions in power; statements on issues that did not exist in their lifetime are blank.',
        '5. Hand-written overrides are applied last.',
        'Facts codes: see the "Facts key" tab. Edit the Python sources in scripts/refs/ and rebuild to change a row; this workbook is for reviewing.',
    ]:
        rm.append([line])
    rm.column_dimensions['A'].width = 140
    for c in rm['A']: c.font = Font(name='Arial', bold=c.row == 1); c.alignment = Alignment(wrap_text=True)

    fills = {-2: 'F4B6B6', -1: 'FADCDC', 0: 'F2F2F2', 1: 'D9EAD3', 2: 'B6D7A8'}

    def sheet(title, rows, head):
        ws = wb.create_sheet(title)
        ws.append(head + STATEMENTS)
        ws.append([''] * len(head) + [TEXT[s] for s in STATEMENTS])
        for meta, ans in rows:
            ws.append(meta + [ans.get(s) for s in STATEMENTS])
        for r in ws.iter_rows():
            for c in r:
                c.font = Font(name='Arial', bold=c.row <= 1, size=9 if c.row == 2 else 10)
                if c.row == 2: c.alignment = Alignment(wrap_text=True, vertical='top')
                if c.row > 2 and c.column > len(head) and isinstance(c.value, int):
                    c.fill = PatternFill('solid', fgColor=fills[c.value]); c.alignment = Alignment(horizontal='center')
        ws.row_dimensions[2].height = 90
        for i in range(1, len(head) + 1): ws.column_dimensions[get_column_letter(i)].width = 22
        for i in range(len(head) + 1, len(head) + len(STATEMENTS) + 1): ws.column_dimensions[get_column_letter(i)].width = 6
        ws.freeze_panes = ws.cell(3, len(head) + 1)

    sheet('Countries', [([c['iso'], c['name'], c['base'], c['note'], c['_facts']], c['_ans']) for c in countries],
          ['ISO', 'Country', 'Base', 'Legal form (constitution)', 'Facts'])
    sheet('Parties', [([p['country'], p['name'], p['short'], p['base'], 'historical' if p['historical'] else p['note']], p['_ans']) for p in parties],
          ['Country', 'Party', 'Short', 'Base', 'Note'])
    sheet('Figures', [([f['name'], f['years'], f['country'], f['role'], IDEOS[f['base']]['name'], f['src']], f['_ans']) for f in figures],
          ['Figure', 'Years', 'Country', 'Role', 'Base ideology', 'Sources'])
    fk = wb.create_sheet('Facts key')
    for line in open(pathlib.Path(__file__).parent / 'countries.py').read().split('"""')[1].strip().splitlines():
        fk.append([line])
    fk.column_dimensions['A'].width = 140
    wb.save(sys.argv[1]); print('saved', sys.argv[1])
