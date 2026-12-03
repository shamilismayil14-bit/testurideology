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


# ---------------------------------------------------------------- real flags (where a movement, party or state flag exists)
def place(ic, x, y, size, col):
    body, w = icon(ic, col)
    return f'<g transform="translate({x - size / 2} {y - size / 2}) scale({size / w:.5f})">{body}</g>'


def rect(c, x=0, y=0, w=300, h=200):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>'


def hstripes(cols):
    n = len(cols)
    return ''.join(rect(c, 0, 200 * i / n, 300, 200 / n + .5) for i, c in enumerate(cols))


def vstripes(cols):
    n = len(cols)
    return ''.join(rect(c, 300 * i / n, 0, 300 / n + .5, 200) for i, c in enumerate(cols))


def text(t, x, y, size, col, weight=800, anchor='middle', family='Arial, Helvetica, sans-serif'):
    return f'<text x="{x}" y="{y}" font-family="{family}" font-size="{size}" font-weight="{weight}" fill="{col}" text-anchor="{anchor}">{t}</text>'


def star(cx, cy, r, col, stroke=None):
    import math
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * 0.382
        pts.append(f'{cx + rr * math.cos(a):.1f},{cy + rr * math.sin(a):.1f}')
    st = f' stroke="{stroke}" stroke-width="3"' if stroke else ''
    return f'<polygon points="{" ".join(pts)}" fill="{col}"{st}/>'


def lorraine(cx, cy, h, col):
    w = h * 0.12
    return (f'<g fill="{col}"><rect x="{cx - w / 2}" y="{cy - h / 2}" width="{w}" height="{h}"/>'
            f'<rect x="{cx - h * 0.22}" y="{cy - h * 0.3}" width="{h * 0.44}" height="{w}"/>'
            f'<rect x="{cx - h * 0.32}" y="{cy - h * 0.08}" width="{h * 0.64}" height="{w}"/></g>')


def crutch(cx, cy, h, col):  # Kruckenkreuz
    w = h * 0.14; a = h / 2; t = h * 0.36
    return (f'<g fill="{col}"><rect x="{cx - w / 2}" y="{cy - a}" width="{w}" height="{h}"/><rect x="{cx - a}" y="{cy - w / 2}" width="{h}" height="{w}"/>'
            f'<rect x="{cx - t / 2}" y="{cy - a}" width="{t}" height="{w}"/><rect x="{cx - t / 2}" y="{cy + a - w}" width="{t}" height="{w}"/>'
            f'<rect x="{cx - a}" y="{cy - t / 2}" width="{w}" height="{t}"/><rect x="{cx + a - w}" y="{cy - t / 2}" width="{w}" height="{t}"/></g>')


def yoke_arrows(cx, cy, col):
    arrows = ''.join(f'<g transform="rotate({a} {cx} {cy})"><rect x="{cx - 2.5}" y="{cy - 62}" width="5" height="124"/>'
                     f'<path d="M{cx - 10} {cy - 52} L{cx} {cy - 72} L{cx + 10} {cy - 52} Z"/></g>' for a in (-30, -15, 0, 15, 30))
    yoke = f'<path d="M{cx - 48} {cy + 6} Q{cx} {cy + 40} {cx + 48} {cy + 6} L{cx + 48} {cy + 18} Q{cx} {cy + 52} {cx - 48} {cy + 18} Z"/>'
    return f'<g fill="{col}">{arrows}{yoke}</g>'


def charkha(cx, cy, r, col):
    spokes = ''.join(f'<line x1="{cx}" y1="{cy}" x2="{cx + r * __import__("math").cos(a * 0.5236):.1f}" y2="{cy + r * __import__("math").sin(a * 0.5236):.1f}"/>' for a in range(12))
    return (f'<g stroke="{col}" stroke-width="4" fill="none"><circle cx="{cx}" cy="{cy}" r="{r}"/>{spokes}'
            f'<line x1="{cx + r + 10}" y1="{cy - r}" x2="{cx + r + 10}" y2="{cy + r}"/><line x1="{cx}" y1="{cy + r}" x2="{cx + r + 30}" y2="{cy + r}"/></g>')


def flame(cx, cy, cols):
    g, w, r = cols
    return (f'<path d="M{cx} {cy - 70} C{cx + 40} {cy - 30} {cx + 45} {cy + 20} {cx} {cy + 55} C{cx - 45} {cy + 20} {cx - 40} {cy - 30} {cx} {cy - 70} Z" fill="{r}"/>'
            f'<path d="M{cx} {cy - 40} C{cx + 25} {cy - 10} {cx + 28} {cy + 20} {cx} {cy + 45} C{cx - 28} {cy + 20} {cx - 25} {cy - 10} {cx} {cy - 40} Z" fill="{w}"/>'
            f'<path d="M{cx} {cy - 12} C{cx + 12} {cy + 5} {cx + 13} {cy + 22} {cx} {cy + 36} C{cx - 13} {cy + 22} {cx - 12} {cy + 5} {cx} {cy - 12} Z" fill="{g}"/>'
            f'<rect x="{cx - 50}" y="{cy + 58}" width="100" height="14" fill="{w}"/>')


def svg(body):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200">{body}</svg>'


SOVIET = rect(R) + place('mdi:hammer-sickle', 52, 62, 54, '#FFD700') + star(52, 22, 11, R, '#FFD700')
REAL = {
    # socialism / communism
    'I051': svg(SOVIET),                                                                # Soviet flag
    'I052': svg(rect(R) + place('mdi:hammer-sickle', 52, 62, 54, '#FFD700') + star(52, 22, 11, '#FFD700')),
    'I054': svg(rect('#DE2910') + place('mdi:hammer-sickle', 60, 55, 70, '#FFDE00')),  # CPC flag
    'I055': svg(rect('#DE2910') + place('mdi:hammer-sickle', 150, 95, 110, '#FFDE00') + text('MLM', 150, 190, 22, '#FFDE00')),
    'I056': svg(rect('#C8102E') + place('mdi:hammer-sickle', 150, 100, 130, '#FFD700')),  # PCP-SL
    'I053': svg(rect('#E41E20') + place('gi:eagle-emblem', 150, 112, 120, BK) + star(150, 36, 18, '#E41E20', '#FFD700')),  # PSR Albania
    'I058': svg(hstripes(['#0C4076', WH, '#C6363C']) + star(150, 100, 52, '#C6363C', '#FCDD09')),  # SFR Yugoslavia
    'I059': svg(rect('#C8102E') + place('gi:hammer-sickle', 150, 92, 120, '#FFD700') + text('조선로동당', 150, 186, 20, '#FFD700', 700, family='sans-serif')),  # WPK-style
    'I060': svg(hstripes(['#D52B1E', BK]) + text('M-26-7', 150, 116, 54, WH, 900)),     # 26th of July Movement
    'I061': svg(rect(R) + vstripes(['#009246', WH, '#CE2B37']).replace('height="200"', 'height="70"').replace('y="0"', 'y="0"') + rect(R, 0, 70, 300, 130) + place('mdi:hammer-sickle', 150, 130, 80, '#FFD700')),
    'I062': svg(rect(R) + place('mdi:hammer-sickle', 135, 100, 120, '#FFD700') + text('4', 205, 150, 90, '#FFD700', 900)),   # Fourth International
    'I063': svg(rect('#B22234') + place('mdi:hammer-sickle', 135, 100, 120, WH) + text('4', 205, 150, 90, WH, 900)),
    'I064': svg(rect(R) + place('mdi:hammer-sickle', 135, 100, 110, WH) + text('4', 205, 150, 80, '#FFD700', 900)),
    'I069': svg(rect(NV) + place('mdi:hammer-sickle', 150, 100, 110, R) + text('4', 215, 150, 70, R, 900)),
    'I071': svg(rect('#B22222')),                                                          # plain red flag of the councils
    'I072': svg(rect(R) + place('mdi:hammer-sickle', 150, 95, 100, BK) + text('PCInt', 150, 185, 24, BK)),
    'I015': svg(rect('#E0313B') + place('gi:rose', 150, 100, 120, WH)),                  # fist-and-rose
    'I042': svg(rect('#C8102E') + place('gi:rose', 150, 100, 120, WH)),
    'I040': svg(rect('#C8102E') + place('gi:turtle', 150, 100, 120, WH)),                # Fabian tortoise
    'I045': svg(hstripes(['#1EB53A', '#000000', '#00A3DD'])),                            # TANU colours
    # anarchism
    'I096': svg(rect(BK)),
    'I083': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#E2001A"/>'),
    'I084': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#E2001A"/>' + text('CNT', 230, 175, 34, WH)),
    'I092': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#2E8B3D"/>'),
    # liberalism / libertarianism
    'I006': svg(rect('#F7D417') + place('mdi:snake', 150, 85, 110, BK) + text("DONT TREAD ON ME", 150, 182, 24, BK, 700, family='Georgia, serif')),  # Gadsden
    'I008': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#FCD116"/>'),
    'I030': svg(vstripes(['#002395', WH, '#ED2939']) + lorraine(150, 100, 120, '#ED2939')),  # Free France
    # fascism and far right
    'I098': svg(rect('#DD0000') + '<circle cx="150" cy="100" r="66" fill="#fff"/>' + f'<g transform="translate(150 100) scale(0.22) translate(-256 -256)">{OWN["swastika"].format(c=BK)}</g>'),
    'I099': svg(rect(R) + '<circle cx="150" cy="100" r="66" fill="#fff"/>' + place('mdi:sword-cross', 150, 100, 90, BK)),  # Black Front
    'I101': svg(vstripes(['#C8102E', BK, '#C8102E']) + yoke_arrows(150, 100, '#C8102E')),    # Falange
    'I103': svg(hstripes(['#ED2939', WH, '#ED2939']) + '<circle cx="150" cy="100" r="58" fill="#fff"/>' + crutch(150, 100, 60, '#ED2939')),     # Fatherland Front
    'I104': svg(rect('#1F4E9C') + '<circle cx="150" cy="100" r="64" fill="#fff"/>' + text('Σ', 150, 132, 96, '#1F4E9C', 700, family='Georgia, serif')),  # AIB
    'I106': svg(rect(WH) + flame(150, 92, ('#009246', WH, '#CE2B37')).replace(f'fill="{WH}"', 'fill="#eee"')),  # MSI flame
    'I108': svg(rect(R) + '<circle cx="150" cy="100" r="66" fill="#fff"/>' + place('mdi:hammer-sickle', 150, 100, 90, BK)),  # NBP
    'I110': svg(rect(BK) + '<circle cx="150" cy="100" r="70" fill="none" stroke="#F2C318" stroke-width="10"/>' + text('λ', 150, 135, 100, '#F2C318', 700, family='Georgia, serif')),
    'I102': svg(rect('#0B4EA2') + '<g fill="#fff"><rect x="141" y="30" width="18" height="140"/><rect x="110" y="58" width="80" height="16"/><rect x="96" y="96" width="108" height="16"/></g>'),  # Hlinka double cross
    # religious politics
    'I124': None,  # filled from flag-icons (Islamic Republic of Iran)
    'I115': svg(rect(WH) + rect('#002868', 0, 0, 130, 100) + '<g fill="#BF0A30"><rect x="57" y="18" width="16" height="66"/><rect x="40" y="36" width="50" height="14"/></g>'),  # Christian flag
    'I119': svg(rect(WH) + rect('#002868', 0, 0, 130, 100) + '<g fill="#BF0A30"><rect x="57" y="18" width="16" height="66"/><rect x="40" y="36" width="50" height="14"/></g>' + text('SOCIAL GOSPEL', 210, 170, 18, '#002868', 700)),
    'I132': svg(rect(WH) + '<path d="M20 10 L280 70 L120 100 L280 130 L20 190 Z" fill="#FF7722"/>'),  # Bhagwa dhwaj
    'I133': svg(hstripes(['#FF9933', WH, '#138808']) + charkha(140, 100, 26, '#000080')),  # Swaraj flag
    'I139': svg(hstripes(['#FF9933', WH, '#138808']) + charkha(140, 100, 26, '#7A4A00')),
    'I131': svg(rect('#F7D417') + f'<g transform="translate(150 100)"><polygon points="0,-80 69,40 -69,40" fill="none" stroke="#000" stroke-width="8"/><polygon points="0,80 69,-40 -69,-40" fill="none" stroke="#000" stroke-width="8"/></g>' + place('gi:fist', 150, 100, 70, BK)),  # Kach
    'I128': svg(rect(BK) + text('لا إله إلا الله محمد رسول الله', 150, 110, 19, WH, 700, family='serif')),  # al-Raya
    'I123': svg(rect('#00843D') + place('mdi:sword-cross', 150, 95, 120, WH) + place('mdi:book-open-page-variant', 150, 70, 60, WH)),
    'I135': svg(vstripes(['#0075C9', '#FFDD00', '#E00000', WH, '#FF7A00'])),            # Buddhist flag
    'I120': svg(rect('#FFD200') + place('gi:eagle-emblem', 150, 100, 150, BK)),        # Byzantine double-headed eagle
    'I027': svg(rect(WH) + ''.join(place('gi:fleur-de-lys', x, y, 40, '#C9A227') for x, y in [(75, 60), (150, 60), (225, 60), (112, 140), (188, 140)])),
    'I105': None,  # rising sun kept

    # user corrections (Dec 2026)
    'I046': svg(rect(WH) + '<circle cx="150" cy="100" r="78" fill="#0B6E3A"/>' + place('mdi:pine-tree', 125, 100, 110, WH) + place('mdi:pine-tree', 175, 100, 110, WH)),  # co-op twin pines
    'I070': svg(rect('#FF4040') + '<circle cx="150" cy="100" r="74" fill="none" stroke="#fff" stroke-width="20"/>' + text('Λ', 150, 132, 96, WH, 400, family='Georgia, "Times New Roman", serif')),
    'I073': svg(rect('#B80000') + '<g fill="none" stroke="#000"><circle cx="150" cy="100" r="88" stroke-width="5" stroke-dasharray="3 4"/><circle cx="150" cy="100" r="80" stroke-width="3"/><circle cx="150" cy="100" r="40" stroke-width="6"/></g>'
               + ''.join(f'<line x1="{150 + 46 * __import__("math").cos(a * 0.1745):.1f}" y1="{100 + 46 * __import__("math").sin(a * 0.1745):.1f}" x2="{150 + 74 * __import__("math").cos(a * 0.1745):.1f}" y2="{100 + 74 * __import__("math").sin(a * 0.1745):.1f}" stroke="#000" stroke-width="4"/>' for a in range(36))
               + place('mdi:hammer-sickle', 145, 104, 52, BK) + place('gi:ak47', 160, 92, 50, BK)),
    # anarchist colours (standard: colour top-left, black bottom-right, no emblem)
    'I081': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#FF6F17"/>'),
    'I082': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#D40000"/>'),
    'I085': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#D40000"/>'),
    'I086': svg(rect(BK)),
    'I087': svg(rect(BK)),
    'I088': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#74ACFF"/>'),
    'I089': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#046A64"/>'),
    'I090': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#640078"/>'),
    'I091': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#FFFFFF"/>' + '<g fill="#000"><rect x="62" y="30" width="14" height="80"/><rect x="40" y="52" width="58" height="14"/></g>'),
    'I093': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#009A00"/>'),
    'I094': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#009A00"/>'),
    'I095': svg(rect(BK) + '<path d="M0 0 H300 L0 200 Z" fill="#808080"/>'),
}

ideos = json.load(open(root / 'src/data/ideologies.json'))
out, missing = {}, []
for i in ideos:
    spec = F.get(i['id'])
    if not spec:
        missing.append(i['name']); continue
    out[i['id']] = REAL.get(i['id']) or flag(*spec)
assert not missing, missing
ir = open(root / 'node_modules/flag-icons/flags/4x3/ir.svg').read()
out['I124'] = ir
json.dump(out, open(root / 'src/data/flags.json', 'w'))
print(len(out), 'flags')
