"""Convert the scoring workbooks and the flowchart data into the site's JSON files.

Run from the repo root:  python3 scripts/convert.py <ideology_workbook.xlsx> <figures_workbook.xlsx>
"""
import json, re, sys, os, math
import openpyxl

IDEO_XLSX, FIG_XLSX = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), '..', 'src', 'data')
os.makedirs(OUT, exist_ok=True)

wb = openpyxl.load_workbook(IDEO_XLSX)
AXSHEETS = [s for s in wb.sheetnames if s[0] == 'A' and s[1].isdigit()]

# ---------- ladder questions (short test) ----------
# options run from the +2 pole to the -2 pole; position axes map to positions
L4 = [2, 1, -1, -2]
L5 = [2, 1, 0, -1, -2]
LADDERS = {
 '1': ("How much power should regions have?", ["Their own constitutions, even the right to leave", "Major lawmaking powers", "Some local self-government", "None: the central government decides everything"], L4),
 '2a': ("Who should hold final power?", ["Everyone, deciding directly", "The many, through elected representatives", "A small group", "One leader"], L4),
 '2b': ("How should rulers get their power?", ["Elected by everyone", "Mostly elected, some posts appointed", "Mostly by birth, appointment or force", "Only by birth, appointment or force"], L4),
 '2c': ("Can the people remove their rulers?", ["Yes, at any time (recall)", "Yes, at regular elections", "Only an elite can remove them", "No, rulers answer to no one"], L4),
 '3': ("Who should coordinate production?", ["Free markets", "Mostly markets, some planning", "An equal mix", "Mostly planning or coordinating bodies", "A central plan or coordinating bodies (councils, guilds, corporations)"], L5),
 '4': ("What should happen to society's customs?", ["Change them freely", "Reform what is unfair", "Change them slowly", "Keep them"], L4),
 '5': ("Should the state enforce a moral way of life?", ["Fully", "In some areas", "Rarely", "Never"], L4),
 '6': ("How should religion and the state relate?", ["Strictly separate", "Separate, but religion respected", "An official religion", "Religious law governs"], L4),
 '7': ("Ecology or economic growth?", ["Ecology first", "Ecology with some growth", "Both equally", "Growth with some ecology", "Growth first"], L5),
 '8': ("How should the world be organised?", ["One united world", "A strong federation of nations", "Cooperating sovereign nations", "Fully independent nations"], L4),
 '9': ("What is your stance on anti-imperialist movements and the current world order?", ["Actively support anti-imperialist movements", "Sympathise with them", "Neutral", "Accept the current world order", "Defend it"], L5),
 '10': ("How should trade work?", ["Strong protection", "Some protection", "Mostly free trade", "Fully free trade"], L4),
 '11': ("What should political decisions rest on?", ["Evidence only", "Mostly evidence", "Evidence and faith equally", "Mostly faith or intuition", "Distrust of official accounts"], L5),
 '12': ("How should society treat technology?", ["Embrace it without limits", "Mostly embrace it", "Be cautious", "Restrain it", "Return to a simpler life"], L5),
 '13': ("What kind of military should a country have?", ["A strong, often-used military", "A defence-focused military", "A minimal military", "No military at all"], L4),
 '14': ("Civil liberties or security?", ["Liberties always first", "Mostly liberties", "A balance", "Mostly security", "Security always first"], L5),
 '15': ("How should fundamental change happen?", ["Elections and the law", "Mass pressure within the law", "Mass disobedience and strikes", "Revolution"], L4),
 '16': ("Who belongs to the nation?", ["Anyone who joins", "Citizens of any origin", "Mainly those of the nation's culture", "Only those of shared descent"], L4),
 '17': ("What comes first, the individual or the community?", ["The individual", "Mostly the individual", "A balance", "Mostly the community", "The community, class or nation"], L5),
 '18': ("How do social classes relate?", ["They share interests", "They cooperate through bargaining", "They conflict, and it must be managed", "Class struggle until classes end"], L4),
 '19': ("How equal should people be?", ["Full equality", "Equality of opportunity", "Some natural hierarchy", "Rule by the naturally superior"], L4),
 '20': ("What should be done with today's society?", ["Restore an earlier order", "Preserve what exists", "Reform it", "Build something entirely new"], ['restore', 'preserve', 'change', 'remake']),
 '21': ("Who should run workplaces?", ["Owners decide", "Managers, with worker input", "Workers on the board", "Workers run it"], L4),
 '22': ("What kind of head of state?", ["An absolute monarch", "A constitutional monarch", "A ceremonial monarch", "An elected president, or none"], [2, 1, 0, -2]),
 '23': ("How open should borders be?", ["Open borders", "Generous", "Controlled", "Strictly limited", "Closed"], L5),
 '24': ("Who should make the big decisions?", ["Experienced leaders", "Mostly leaders", "A balance", "Mostly the people", "The people, against the elite"], L5),
 '25': ("What should the justice system aim for?", ["Punishment", "Mostly punishment", "Rehabilitation", "Community alternatives", "Abolish prisons and police"], ['punishment', 'punishment', 'rehabilitation', 'abolition', 'abolition']),
 '26': ("How should state power be divided?", ["Fully separated, with strong courts", "Separated", "Partly combined", "One body holds all powers"], L4),
}
EXTRA_SHORT = {
 'party': ("How many parties should compete for power?", [("Several parties with different programmes", {'2c.R1': 2, '2c.R2': -2}), ("A single party should guide the state", {'2c.R1': -2, '2c.R2': 2}), ("No parties at all", {'2c.R1': -2, '2c.R2': -2})]),
 'basis': ("If rulers are not chosen by the people, what gives them the right to rule?", [("Birth", '2b.R1'), ("Owning property", '2b.R2'), ("Wealth", '2b.R3'), ("Expertise", '2b.R4'), ("Force", '2b.R5'), ("God or religious law", '2b.R6'), ("Embodying the nation", '2b.R7'), ("Nothing: they have no right", None)]),
}

POLE_RE = re.compile(r'\+2 = (.*?), -2 = (.*?)\)')
axes = []
for sn in AXSHEETS:
    ws = wb[sn]
    m = re.match(r'(\d+)(\w*)', sn.split(' ')[0][1:]); aid = str(int(m.group(1))) + m.group(2)
    name = sn.split(' ', 1)[1]
    hdr = [c.value for c in ws[1]]
    ids = [c.value for c in ws[2]]
    row3 = [c.value for c in ws[3]]
    pos_axis = any(isinstance(x, str) and x in ('restore', 'punishment') for x in row3)
    stmts = []
    for j, v in enumerate(ids):
        if not (v and '·' in str(v)): continue
        sid, facet = [s.strip() for s in str(v).split('·')]
        if not re.match(r'^\d', sid): continue
        report = '.R' in sid
        s = dict(id=sid, text=str(hdr[j]).strip(), facet=facet)
        if pos_axis: s['position'] = row3[j]
        elif report: s['reportOnly'] = True; s['reportKey'] = row3[j]
        else: s['dir'] = int(row3[j])
        stmts.append(s)
    ax = dict(id=aid, sheet=sn, name=name, statements=stmts)
    score_hdr = next((h for h in hdr if h and str(h).startswith('Axis score')), None)
    if pos_axis:
        ax['kind'] = 'position'
        ax['positions'] = list(dict.fromkeys(s['position'] for s in stmts))
    else:
        ax['kind'] = 'two-pole'
        m = POLE_RE.search(score_hdr); ax['poles'] = [m.group(1), m.group(2)]
    q, opts, sc = LADDERS[aid]
    ax['ladder'] = dict(question=q, options=[dict(label=o, value=s) for o, s in zip(opts, sc)])
    axes.append(ax)
for ax in axes:
    if ax['id'] == '2c': ax['partyQuestion'] = dict(question=EXTRA_SHORT['party'][0], options=[dict(label=l, answers=a) for l, a in EXTRA_SHORT['party'][1]])
    if ax['id'] == '2b': ax['basisQuestion'] = dict(question=EXTRA_SHORT['basis'][0], options=[dict(label=l, statement=s) for l, s in EXTRA_SHORT['basis'][1]])

# medium test: one statement per facet, up to 3 per axis (position axes: one per position)
for ax in axes:
    seen, pick = set(), []
    for s in ax['statements']:
        if s.get('reportOnly'): continue
        key = s.get('position') or s['facet']
        if key in seen: continue
        seen.add(key); pick.append(s['id'])
    if ax['kind'] == 'two-pole': pick = pick[:3]
    if len(pick) < 2 and ax['kind'] == 'two-pole':
        extra = [s['id'] for s in ax['statements'] if not s.get('reportOnly') and s['id'] not in pick]
        pick += extra[:2 - len(pick)]
    ax['medium'] = pick
    if ax['id'] == '2c': ax['medium'] += ['2c.R1', '2c.R2']

# ---------- ideologies ----------
wi = wb['Ideologies']
ideologies = []
answers = {}
for sn in AXSHEETS:
    ws = wb[sn]
    ids = [str(c.value).split('·')[0].strip() if c.value and '·' in str(c.value) and str(c.value)[0].isdigit() else None for c in ws[2]]
    for r in range(4, ws.max_row + 1):
        iid = ws.cell(r, 1).value
        if not iid: continue
        a = answers.setdefault(iid, {})
        for j, sid in enumerate(ids):
            if sid:
                v = ws.cell(r, j + 1).value
                if isinstance(v, (int, float)): a[sid] = v
def slug(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
for row in wi.iter_rows(min_row=2, values_only=True):
    if not row[0]: continue
    iid, name, fam, branch, cfam, tint, colour, panel, texts = row[:9]
    ideologies.append(dict(id=iid, slug=slug(name), name=name, family=fam, branch=branch, colourFamily=cfam,
                           religiousTint=(tint == 'yes'), colour=colour, panel=panel or '', texts=(texts or '').replace('Texts: ', ''),
                           answers=answers.get(iid, {})))
# reference regime names from the workbook Summary, for tests
wv = openpyxl.load_workbook(IDEO_XLSX, data_only=True)['Summary']
ref = {}
for r in wv.iter_rows(min_row=3, values_only=True):
    if r[0] and str(r[0]).startswith('I'): ref[r[0]] = dict(regime=r[7], time=r[25], justice=r[30])
for i in ideologies: i['workbook'] = ref.get(i['id'], {})

# ---------- flows ----------
src = open(os.path.join(os.path.dirname(__file__), 'flowcharts.py')).read().split('QW,AW,QH')[0]
g = {}; exec(src, g)
TREES = g['TREES']
gsrc = open(os.path.join(os.path.dirname(__file__), 'flowcharts.py')).read()
mstart = gsrc.index('MOD={'); mend = gsrc.index('ytop=')
exec(gsrc[mstart:mend], g)
MOD = g['MOD']
byname = {i['name'].lower(): i['id'] for i in ideologies}
ALIAS = {'fusionism': 'Fusionism (US)', 'velayat-e faqih': 'Velayat-e faqih (Iran)',
         'radical right populism (conservatism, border case)': 'Radical right populism', 'lukács, korsch': 'Lukacs, Korsch'}
unmapped = set()
def rid(name):
    n = ALIAS.get(name.lower(), name)
    if n.lower() in byname: return byname[n.lower()]
    cand = [i['id'] for i in ideologies if i['name'].lower().startswith(n.lower()) or n.lower().startswith(i['name'].lower())]
    if len(cand) == 1: return cand[0]
    unmapped.add(name); return None
nodes = {}
counter = [0]
def clean(label):
    m = re.match(r'\*\*(.+?)\*\*\s*(.*)', label)
    return (m.group(1), m.group(2)) if m else ('', label)
FAMILY_RESULTS = {
 'Liberalism (L1a)': dict(family='Liberalism', start='L1a'), 'Liberalism': dict(family='Liberalism', start='L2'),
 'Conservatism': dict(family='Conservatism'), 'Conservatism + nationalist': dict(family='Conservatism', modifier='nationalist'),
 'Socialism': dict(family='Socialism'), 'Socialism + national liberation': dict(family='Socialism', modifier='national liberation'),
 'Anarchism': dict(family='Anarchism'), 'Fascism': dict(family='Fascism'), 'Religious politics': dict(family='Religious politics')}
def build(node, tree):
    label, ans = node
    code, text = clean(label)
    counter[0] += 1
    nid = f'{tree}:{code or "Q"}:{counter[0]}'
    opts = []
    for o, tg in ans:
        if tg is None: continue
        if isinstance(tg, tuple): opts.append(dict(label=o, next=build(tg, tree)))
        elif tg == '__R3__': continue
        elif tree == 'family': opts.append(dict(label=o, family=FAMILY_RESULTS[tg]))
        else: opts.append(dict(label=o, result=rid(tg), resultName=tg))
    nodes[nid] = dict(id=nid, code=code, question=text, options=opts)
    return nid
FAM_KEYS = {'1. Family test': 'family', '2a. Liberalism': 'Liberalism', '2b. Conservatism': 'Conservatism', '2c. Socialism': 'Socialism',
            '2d. Anarchism': 'Anarchism', '2e. Fascism': 'Fascism', '2f. Religious politics': 'Religious politics'}
roots = {}
for title, tree in TREES:
    k = FAM_KEYS[title]; roots[k] = build(tree, k)
# liberalism: skip the "Start" question; record the entry points
lib_start = nodes[roots['Liberalism']]
entry = {'Liberalism': {o['label']: o['next'] for o in lib_start['options']}}
liberal_entries = {'L1a': entry['Liberalism']['Yes'], 'L2': entry['Liberalism']['No']}
del nodes[roots['Liberalism']]
roots['Liberalism'] = liberal_entries['L2']
flows = dict(nodes=nodes, roots=roots, entries={'Liberalism': liberal_entries},
             modifiers={f: [dict(question=q, modifier=m) for q, m in qs] for f, qs in MOD.items()})
# extra family-test modifiers
if unmapped: print('UNMAPPED results:', sorted(unmapped))

# ---------- figures (test fixtures) ----------
fb = openpyxl.load_workbook(FIG_XLSX)
fans = {}
for sn in [s for s in fb.sheetnames if s[0] == 'A' and s[1].isdigit()]:
    ws = fb[sn]
    ids = [str(c.value).split('·')[0].strip() if c.value and '·' in str(c.value) and str(c.value)[0].isdigit() else None for c in ws[2]]
    for r in range(4, ws.max_row + 1):
        fid = ws.cell(r, 1).value
        if not fid: continue
        a = fans.setdefault(fid, {})
        for j, sid in enumerate(ids):
            v = ws.cell(r, j + 1).value
            if sid and isinstance(v, (int, float)): a[sid] = v
fv = openpyxl.load_workbook(FIG_XLSX, data_only=True)['Summary']
figures = []
for r in fv.iter_rows(min_row=3, values_only=True):
    if r[0] and str(r[0]).startswith('F'):
        exp = [byname[x.lower()] for x in r[2].split(' / ')]
        figures.append(dict(id=r[0], name=r[1], expectedIdeologies=exp, expectedRegime=r[7], answers=fans[r[0]]))

for fn, obj in [('axes.json', axes), ('ideologies.json', ideologies), ('flows.json', flows)]:
    json.dump(obj, open(os.path.join(OUT, fn), 'w'), ensure_ascii=False, indent=1)
os.makedirs(os.path.join(OUT, '..', '..', 'test-fixtures'), exist_ok=True)
json.dump(figures, open(os.path.join(OUT, '..', '..', 'test-fixtures', 'figures.json'), 'w'), ensure_ascii=False, indent=1)
print(len(axes), 'axes;', sum(len(a['statements']) for a in axes), 'statements;', len(ideologies), 'ideologies;', len(nodes), 'flow nodes;', len(figures), 'figures')
print('medium:', sum(len(a['medium']) for a in axes))
