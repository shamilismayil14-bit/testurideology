"""Generate a flag (SVG) for every ideology -> src/data/flags.json.

Icons: Material Design Icons (mdi, Apache-2.0) and game-icons.net (gi, CC BY 3.0, credited on the
About page). A few symbols are drawn here (own:*). Run: python3 scripts/flags.py
"""
import json, pathlib

root = pathlib.Path(__file__).resolve().parents[1]
MDI = json.load(open(root / 'node_modules/@iconify-json/mdi/icons.json'))['icons']
GI = json.load(open(root / 'node_modules/@iconify-json/game-icons/icons.json'))['icons']

# colours
R, DR, BK, GD, YL, BL, NV, WH, GN, BR, PU, OR, GR = ('#C8102E', '#8B0000', '#141414', '#C9A227', '#F2C318', '#1F4E9C',
                                                       '#0B2545', '#FFFFFF', '#2E8B3D', '#6B3E1F', '#6B2C91', '#E8761B', '#8A8A8A')

OWN = {
    # 512x512 boxes
    'fasces': '<g fill="{c}" transform="translate(-147 -108) scale(1.45)">' + ''.join(f'<rect x="{x}" y="120" width="22" height="350" rx="10"/>' for x in (196, 222, 248, 274, 300)) +
              '<rect x="186" y="170" width="146" height="26" rx="6"/><rect x="186" y="300" width="146" height="26" rx="6"/>'
              '<rect x="186" y="420" width="146" height="26" rx="6"/><rect x="250" y="60" width="16" height="70"/>'
              '<path d="M266 50 C330 30 380 60 390 120 C350 105 310 110 266 125 Z"/></g>',
    'swastika': '<g fill="{c}" transform="rotate(45 256 256)"><rect x="226" y="96" width="60" height="320"/>'
                '<rect x="96" y="226" width="320" height="60"/><rect x="286" y="96" width="130" height="60"/>'
                '<rect x="356" y="286" width="60" height="130"/><rect x="96" y="356" width="130" height="60"/>'
                '<rect x="96" y="96" width="60" height="130"/></g>',
    'blacksun': '<g fill="{c}">' + ''.join(
        f'<path transform="rotate({a} 256 256)" d="M248 256 L248 60 L300 40 L276 70 L264 256 Z"/>' for a in range(0, 360, 30)) +
        '<circle cx="256" cy="256" r="60"/></g>',
    'risingsun': '<g fill="{c}">' + ''.join(
        f'<path transform="rotate({a} 256 256)" d="M256 256 L200 -300 L312 -300 Z"/>' for a in range(0, 360, 24)) +
        '<circle cx="256" cy="256" r="110"/></g>',
}


def icon(name, colour):
    if name.startswith('own:'):
        return OWN[name[4:]].format(c=colour), 512
    pack, n = name.split(':')
    src = {'mdi': (MDI, 24), 'gi': (GI, 512)}[pack]
    body = src[0][n]['body']
    w = src[0][n].get('width', src[1])
    body = body.replace('currentColor', colour)
    if 'fill=' not in body.split('>')[0]:
        body = f'<g fill="{colour}">{body}</g>'
    return body, w


def flag(layout, cols, ic=None, icol=WH, disc=None):
    W, H = 300, 200
    p = []
    if layout == 'solid':
        p.append(f'<rect width="{W}" height="{H}" fill="{cols[0]}"/>')
    elif layout == 'diag':
        p.append(f'<rect width="{W}" height="{H}" fill="{cols[1]}"/><path d="M0 0 H{W} L0 {H} Z" fill="{cols[0]}"/>')
    elif layout in ('h', 'v'):
        n = len(cols)
        for i, c in enumerate(cols):
            if layout == 'h':
                p.append(f'<rect y="{H * i / n:.2f}" width="{W}" height="{H / n + .5:.2f}" fill="{c}"/>')
            else:
                p.append(f'<rect x="{W * i / n:.2f}" width="{W / n + .5:.2f}" height="{H}" fill="{c}"/>')
    if disc:
        p.append(f'<circle cx="150" cy="100" r="68" fill="{disc}"/>')
    if ic:
        body, w = icon(ic, icol)
        size = 100 if disc else 120
        s = size / w
        p.append(f'<g transform="translate({150 - size / 2} {100 - size / 2}) scale({s:.5f})">{body}</g>')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{"".join(p)}</svg>'


F = {
    # liberalism
    'I001': ('solid', [YL], 'mdi:torch', BK), 'I002': ('diag', [YL, '#E05A4F'], 'mdi:scale-balance', WH),
    'I003': ('diag', [YL, '#3A6EA5'], 'gi:globe', WH), 'I004': ('h', [BK, R, YL], 'mdi:scale-balance', BK, WH),
    'I005': ('diag', [YL, BL], 'mdi:torch', WH), 'I006': ('solid', [YL], 'mdi:snake', BK),
    'I007': ('solid', [NV], 'mdi:currency-usd', GD), 'I008': ('diag', [YL, BK]),
    'I009': ('diag', [YL, BR], 'mdi:snake', WH), 'I010': ('diag', [GN, YL], 'mdi:earth', WH),
    'I011': ('diag', [YL, R], 'mdi:hand-peace', WH), 'I012': ('diag', [YL, '#6FA8DC'], 'mdi:scale-balance', BK),
    'I013': ('v', [BL, WH, R], 'gi:laurels', GD), 'I014': ('diag', [YL, '#0B8F8F'], 'mdi:bitcoin', WH),
    'I015': ('solid', ['#E0313B'], 'gi:rose', WH), 'I016': ('diag', ['#E0313B', YL], 'gi:rose', WH),
    # conservatism
    'I017': ('solid', [BL], 'gi:oak', WH), 'I018': ('solid', [NV], 'mdi:castle', GD), 'I019': ('solid', [PU], 'mdi:crown', GD),
    'I020': ('h', [PU, GD], 'mdi:shield-crown', WH), 'I021': ('v', [PU, DR, GD], 'mdi:crown', WH),
    'I022': ('solid', ['#B22234'], 'mdi:crown', WH), 'I023': ('solid', [BK], 'mdi:crown', GD),
    'I024': ('solid', [PU], 'mdi:book-open-variant', GD), 'I025': ('h', [PU, BL], 'mdi:crown', WH),
    'I026': ('h', [BL, WH, BL], 'mdi:crown', GD), 'I027': ('solid', [WH], 'gi:fleur-de-lys', GD),
    'I028': ('diag', [BL, R], 'gi:oak', WH), 'I029': ('solid', [NV], 'mdi:shield-sword', WH),
    'I030': ('v', [BL, WH, R], 'mdi:cross-bolnisi', NV), 'I031': ('diag', [BL, YL], 'mdi:snake', WH),
    'I032': ('diag', [BL, '#B22234'], 'gi:eagle-emblem', WH), 'I033': ('diag', [BL, BR], 'mdi:cross', WH),
    'I034': ('solid', ['#123A7A'], 'gi:eagle-emblem', WH), 'I035': ('solid', [BL], 'mdi:church', WH),
    'I036': ('solid', ['#2B1B3F'], 'gi:sun', GD), 'I037': ('solid', [BK], 'mdi:crown', '#3FA9F5'),
    # socialism
    'I038': ('solid', ['#E05A4F'], 'gi:sun', WH), 'I039': ('h', [R, BK], 'mdi:hammer', WH),
    'I040': ('solid', [R], 'gi:turtle', WH), 'I041': ('solid', ['#B22234'], 'gi:anvil', WH),
    'I042': ('diag', [R, DR], 'gi:rose', WH), 'I043': ('diag', [R, YL], 'mdi:handshake', WH),
    'I044': ('solid', [R], 'mdi:hand-heart', WH), 'I045': ('h', [R, BK, GN], 'mdi:star', GD),
    'I046': ('solid', [R], 'gi:pine-tree', WH), 'I047': ('diag', [R, PU], 'mdi:account-group', WH),
    'I048': ('solid', [R], 'mdi:book-open-variant', GD), 'I049': ('solid', [DR], 'mdi:book-open-variant', WH),
    'I050': ('h', [R, WH, R], 'mdi:book-open-variant', DR),
    'I051': ('solid', [R], 'mdi:hammer-sickle', YL), 'I052': ('solid', [DR], 'mdi:hammer-sickle', YL),
    'I053': ('solid', [R], 'gi:eagle-emblem', BK), 'I054': ('solid', [R], 'mdi:star', YL), 'I055': ('solid', [DR], 'mdi:star', YL),
    'I056': ('solid', ['#A00000'], 'mdi:hammer-sickle', WH), 'I057': ('h', [R, GN], 'gi:globe', YL),
    'I058': ('h', [BL, WH, R], 'mdi:star', R), 'I059': ('h', [BL, R, BL], 'mdi:star', R, WH),
    'I060': ('solid', [BK], 'mdi:star', R), 'I061': ('diag', [R, BL], 'mdi:hammer-sickle', WH),
    'I062': ('solid', [R], 'gi:hammer-sickle', WH), 'I063': ('solid', ['#B22234'], 'gi:hammer-sickle', YL),
    'I064': ('diag', [R, OR], 'gi:hammer-sickle', WH), 'I065': ('v', [R, BK], 'gi:hammer-sickle', WH),
    'I066': ('solid', [R], 'gi:fist', WH), 'I067': ('diag', [R, '#E05A4F'], 'gi:fist', WH),
    'I068': ('h', [R, WH, R], 'gi:hammer-sickle', R, WH), 'I069': ('solid', [NV], 'mdi:alien', R),
    'I070': ('solid', ['#B22234'], 'gi:rose', BK), 'I071': ('h', [R, BK], 'mdi:account-group', WH),
    'I072': ('solid', [DR], 'gi:hammer-sickle', BK), 'I073': ('diag', [R, BK], 'mdi:fire', WH),
    'I074': ('solid', [DR], 'gi:quill-ink', WH), 'I075': ('solid', ['#B22234'], 'gi:open-book', WH),
    'I076': ('diag', [R, '#333333'], 'mdi:owl', WH), 'I077': ('solid', [R], 'gi:gears', WH),
    'I078': ('solid', [R], 'mdi:account-group', YL), 'I079': ('diag', [R, BK], 'gi:uprising', WH),
    'I080': ('solid', [R], 'gi:atom', WH),
    # anarchism
    'I081': ('diag', [BK, OR], 'gi:beehive', WH), 'I082': ('diag', [BK, R], 'gi:wheat', WH), 'I083': ('diag', [R, BK]),
    'I084': ('diag', [R, BK], 'gi:cat', WH), 'I085': ('diag', [R, BK], 'gi:anarchy', WH), 'I086': ('h', [BK, R, BK], 'gi:anarchy', WH),
    'I087': ('solid', [BK], 'mdi:fire', R), 'I088': ('diag', [BK, YL], 'gi:anarchy', YL), 'I089': ('solid', [BK], 'gi:vortex', WH),
    'I090': ('diag', [BK, PU], 'mdi:gender-female', WH), 'I091': ('diag', [BK, WH], 'mdi:cross', R),
    'I092': ('diag', [BK, GN], 'mdi:account-group', WH), 'I093': ('diag', [GN, BK], 'mdi:leaf', WH),
    'I094': ('diag', [BR, BK], 'mdi:pine-tree', WH), 'I095': ('diag', [BK, GR], 'gi:anarchy', WH), 'I096': ('solid', [BK]),
    # fascism
    'I097': ('solid', [BK], 'own:fasces', GD), 'I098': ('solid', [R], 'own:swastika', BK, WH),
    'I099': ('solid', [R], 'mdi:sword-cross', BK, WH), 'I100': ('solid', [BK], 'mdi:cross-celtic', WH),
    'I101': ('v', [R, BK, R]), 'I102': ('solid', [BK], 'mdi:cross', GD), 'I103': ('h', [R, WH, R], 'mdi:cross', BK),
    'I104': ('solid', [BL], 'mdi:sigma', BL, WH), 'I105': ('solid', [WH], 'own:risingsun', R),
    'I106': ('solid', ['#2A2A2A'], 'own:fasces', WH), 'I107': ('diag', [BK, GN], 'mdi:fire', WH),
    'I108': ('solid', [R], 'mdi:hammer-sickle', BK, WH), 'I109': ('solid', ['#1A1A1A'], 'own:blacksun', GD),
    'I110': ('solid', [YL], 'mdi:lambda', BK), 'I111': ('h', [BL, BR], 'mdi:bullhorn', WH), 'I112': ('h', [BK, GR, WH]),
    # religious politics
    'I113': ('solid', [OR], 'mdi:cross', WH), 'I114': ('solid', [WH], 'mdi:cross', GD), 'I115': ('h', [BL, WH, BL], 'mdi:cross', R),
    'I116': ('solid', [WH], 'mdi:book-cross', BK), 'I117': ('solid', [R], 'mdi:cross', YL), 'I118': ('solid', ['#3B7D3B'], 'gi:wheat', YL),
    'I119': ('solid', ['#E05A4F'], 'mdi:book-cross', WH), 'I120': ('solid', [YL], 'gi:eagle-emblem', BK),
    'I121': ('h', [GN, WH, GN], 'mdi:book-open-variant', GN), 'I122': ('diag', [GN, BL], 'mdi:star-crescent', WH),
    'I123': ('solid', [GN], 'mdi:sword-cross', WH), 'I124': ('h', ['#239F40', WH, '#DA0000'], 'mdi:star-crescent', '#DA0000'),
    'I125': ('diag', [GN, R], 'mdi:star-crescent', WH), 'I126': ('solid', ['#1E5E3A'], 'mdi:mosque', WH),
    'I127': ('solid', [BK], 'mdi:sword', WH), 'I128': ('solid', [BK], 'mdi:star-crescent', WH),
    'I129': ('h', ['#0038B8', WH, '#0038B8'], 'mdi:star-david', '#0038B8'), 'I130': ('solid', [BK], 'mdi:menorah', WH),
    'I131': ('solid', [YL], 'gi:fist', BK), 'I132': ('solid', ['#FF8C1A'], 'mdi:om', WH),
    'I133': ('h', ['#FF9933', WH, '#138808'], 'mdi:dharmachakra', '#000080'), 'I134': ('diag', [R, YL], 'mdi:dharmachakra', WH),
    'I135': ('v', ['#0075C9', '#FFDD00', '#E00000', WH, '#FF7A00']), 'I136': ('solid', ['#FF9F1C'], 'gi:lotus', WH),
    'I137': ('diag', [R, WH], 'mdi:cross', GD), 'I138': ('diag', [R, '#0038B8'], 'mdi:star-david', WH),
    'I139': ('solid', ['#138808'], 'gi:sun', '#FF9933'),
}

ideos = json.load(open(root / 'src/data/ideologies.json'))
out, missing = {}, []
for i in ideos:
    spec = F.get(i['id'])
    if not spec:
        missing.append(i['name']); continue
    out[i['id']] = flag(*spec)
assert not missing, missing
json.dump(out, open(root / 'src/data/flags.json', 'w'))
print(len(out), 'flags')
