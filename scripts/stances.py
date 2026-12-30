"""Sides in conflicts (today's and past) and two issues, for every ideology, country, party and figure.
Writes src/data/stances.json: one string per entry, one character per topic in ORDER.
  0..4 = known position, from fully the second side to fully the first side; 2 = neutral or both
  a..e = the same scale, but our estimate from the ideology it stands closest to (counts half in matches)
  _    = not known, or before / after its time (never counted)
Country positions on today's conflicts come from votes and recognitions:
  Palestine: UNGA vote of 1 Dec 2026 on the occupation and recognition of Palestine (Oct 2026)
  Ukraine:   UNGA ES-11/1 (2 Mar 2022): 141 for, 5 against, 35 abstentions
  Taiwan:    the 12 states with diplomatic relations with Taipei (Dec 2026)
  Cuba:      UNGA vote of 28 Oct 2026: 130 for, 17 against, 25 abstentions
  Iran:      statements on the US-Israeli war that began on 28 Feb 2026
"""
import json, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[1]; D = ROOT / 'src/data'
load = lambda n: json.loads((D / n).read_text())
# first side / second side
ORDER = ['pal', 'ukr', 'twn', 'kor', 'krb', 'ksh', 'irn', 'cub',   # Palestine/Israel Ukraine/Russia China/Taiwan North/South Armenia/Azerbaijan India/Pakistan Iran/US+Israel Cuba/US
         'fre', 'usc', 'rus', 'spa', 'ww2', 'chn', 'vie', 'cld',   # Revolution/Monarchy Union/Confederacy Reds/Whites Republic/Nationalists Allies/Axis Communists/Nationalists North/South+US USSR/US
         'gen', 'gun']                                             # more than two/only two   strict control/right to own
START = dict(pal=1948, ukr=2014, twn=1949, kor=1948, krb=1988, ksh=1947, irn=1979, cub=1960,
             fre=1789, usc=1861, rus=1917, spa=1936, ww2=1939, chn=1927, vie=1955, cld=1947, gen=1990, gun=1900)
ideo = {i['id']: i for i in load('ideologies.json')}
F = load('foreignRefs.json')
num = lambda c: None if c in '_' else 2 if c == 'n' else int(c)

# ---------------------------------------------------------------- ideologies
# today: Palestine, Ukraine, Iran, Korea and Vietnam come from the foreign policy answers already reviewed;
# the rest is written here by current:  twn krb ksh cub | fre usc rus spa ww2 chn cld | gen gun
G = {}
def grp(ids, s):
    s = s.replace(' ', ''); assert len(s) == 13, s
    for i in ids: G[f'I{i:03d}'] = s
R = range
#                                   t k k c  f u r s w c c  g g
grp([1, 12], '1__1 3414401 23'); grp([2, 13], '1__2 4414401 43'); grp([3, 4, 5], '0__0 3404400 23'); grp([10], '1__2 4424411 34')
grp([6, 8, 14], '0__1 3222401 30'); grp([7], '0__0 3402400 20'); grp([9], '0__1 1112301 00'); grp([11], '1__2 4433412 41')
grp([15], '1__3 4434421 44'); grp([16], '1__2 4424411 43')
grp([17, 25, 28], '1__1 0401400 13'); grp([18, 19, 20, 21, 22, 23, 27, 36], '1__1 0100200 02'); grp([24], '1__1 1301300 02')
grp([26], '1__1 1413401 23'); grp([29], '1__1 1201300 03'); grp([30], '2__2 3402411 23'); grp([31], '0__0 1301400 00'); grp([32], '0__0 2402400 11')
grp([33], '1__1 0000200 00'); grp([34, 35], '1__1 1301400 01'); grp([37], '1__1 0100300 02'); grp([111], '1__1 2301300 00')
grp([38, 39, 41, 44, 46], '2__3 4433432 43'); grp([40], '1__3 4434421 44'); grp([42, 43], '2__3 4434432 43'); grp([45], '3__4 4444433 23'); grp([47], '1__3 4424422 42')
grp([49, 50], '2__3 4424421 43'); grp([51], '4__4 4444444 21'); grp([52], '3__4 4444444 21'); grp([53], '2__3 4444432 11'); grp([54, 55, 56, 57], '3__3 4444442 31')
grp([58], '3__3 4444432 22'); grp([59], '4__4 4444444 04'); grp([60], '4__4 4444444 31'); grp([61], '3__3 4444433 43')
grp([62, 63, 64, 67, 68], '3__4 4444443 42'); grp([65, 66], '2__3 4444432 42'); grp([69], '3__4 4444443 32'); grp([70, 74, 75, 76, 77, 78, 80], '2__3 4444432 42')
grp([71], '2__2 4432422 42'); grp([72, 73], '2__2 4432222 32'); grp([79], '2__3 4433432 41'); grp([140], '4__4 4444444 01')
grp(list(R(81, 88)) + [90, 92, 96], '1__2 4434422 41'); grp([88, 89, 95], '1__2 3322322 31'); grp([91], '1__3 3423322 32'); grp([93, 94], '1__2 3322322 32')
grp([97, 101, 102, 103, 104, 106], '1__1 0100000 01'); grp([98, 99, 100, 109], '1__1 0000000 01'); grp([105], '2__1 0200000 03'); grp([107], '3__3 1100102 01'); grp([108], '3__4 2222133 01')
grp([110, 112], '1__1 0000200 00');
grp([113], '1__1 1411400 13'); grp([114, 116], '1__1 0100200 01'); grp([115], '0__0 0100300 00'); grp([117], '2__4 3444433 33'); grp([118], '1__1 0312400 12')
grp([119, 137], '2__3 4434421 33'); grp([120], '2__1 0200400 02'); grp([121], '2_12 3_2_411 13'); grp([122], '2002 2_1_411 03'); grp([123, 126, 128], '1000 1_1_2_1 0_')
grp([124], '3003 1_1_2_1 0_'); grp([125], '3003 3_3_433 1_'); grp([127], '1000 0_0___0 01'); grp([129, 130, 131], '1_40 1_12400 01');
grp([132], '1_41 1_1_3_1 13'); grp([133, 139], '2_33 3422422 34'); grp([134], '3__3 3_33433 23'); grp([135], '3_22 1____22 03'); grp([136], '2__3 3422422 34'); grp([138], '1__2 4433411 34')
KEYS = ['twn', 'krb', 'ksh', 'cub', 'fre', 'usc', 'rus', 'spa', 'ww2', 'chn', 'cld', 'gen', 'gun']
IDEO = {}
for i, x in ideo.items():
    s = dict(zip(KEYS, [None if c == '_' else int(c) for c in G[i]]))
    f = F['i:' + x['slug']][20:]
    inv = lambda k: None if num(f[k]) is None else 4 - num(f[k])
    s.update(kor=inv(0), vie=inv(1), ukr=num(f[12]), pal=inv(13), irn=inv(14))
    IDEO[i] = s

def write(ex, est=None):
    out = ''
    for k in ORDER:
        if ex.get(k) is not None: out += str(ex[k])
        elif est and est.get(k) is not None: out += 'abcde'[est[k]]
        else: out += '_'
    return out
def parse(s): return {t[:3]: int(t[3]) for t in s.split()}

# ---------------------------------------------------------------- countries
refs = load('refs.json')
S = lambda s: s.split()
cty = {c['id']: {} for c in refs['countries']}
def put(k, v, ids):
    for c in S(ids) if isinstance(ids, str) else ids:
        assert c in cty, c
        cty[c][k] = v
norec = 'us de jp it nl ch at gr dk fi nz kr sg hr il ee lv lt md mk li pa cm er mm fj sb ki ws to tv nr mh fm pw be bo hn'
put('pal', 3, cty); put('pal', 2, norec); put('pal', 1, 'ar py nr pw fm pg'); put('pal', 0, 'il us')
put('pal', 4, 'ps ir tr sy lb jo ye om qa kw sa iq dz tn ly eg mr so dj km pk my id bn mv za ie es cu ve ni')
del cty['co']['pal'], cty['tw']['pal'], cty['xk']['pal'], cty['sy']['pal'], cty['ve']['pal']
put('ukr', 3, cty)
put('ukr', 4, 'ua us gb ie fr de it es pt nl be lu at dk se no fi is ee lv lt pl cz si hr ro bg gr cy mt ca au nz jp al me mk md xk tw')
put('ukr', 3, 'us bg cy mt ie at hu sk mk'); put('ukr', 2, 'dz am bd bo bi cf cn cg sv gq in iq kz kg la mg ml mn mz na pk sn za ss lk sd tj ug tz vn zw us')
put('ukr', 1, 'cu ir ni er'); put('ukr', 0, 'ru by kp')
for c in S('az bf cm sz et gn gw ma tg tm uz ve sy'): cty[c].pop('ukr', None)
put('twn', 0, 'tw bz sz gt ht mh pw py kn lc vc tv'); put('twn', 1, 'us jp'); put('twn', 4, 'cn ru kp pk la kh by rs ni cu ir zw')
put('kor', 0, 'kr us jp'); put('kor', 3, 'cn'); put('kor', 4, 'kp ru')
put('krb', 0, 'az tr pk'); put('krb', 4, 'am'); put('krb', 3, 'fr in gr cy'); put('krb', 1, 'il hu')
put('ksh', 4, 'in'); put('ksh', 3, 'il'); put('ksh', 0, 'pk'); put('ksh', 1, 'tr az cn my')
put('irn', 0, 'us il ar'); put('irn', 1, 'ca au qa ae bh kw sa gb fr de'); put('irn', 2, 'tr jo eg bd lk jp mx es in'); put('irn', 3, 'cn ru pk iq om br'); put('irn', 4, 'ir kp cu')
against = 'us il ar ba co cr cz ec hu lt ma mk py si tt ua ae'; abst = 'al bh bg cl hr do ee de gr gy ht hn it jm lv me nl pw pe pl qa kr md ro sb'
put('cub', 1, against); put('cub', 0, 'us il ar'); put('cub', 2, abst); put('cub', 4, 'cu cn ru vn kp ni ir mx')
put('gen', 0, 'us hu sk ru ge by'); put('gen', 4, 'de ca nz au ar is mt at np'); put('gen', 3, 'in pk bd')
put('gun', 0, 'us'); put('gun', 4, 'jp gb sg cn kr au nz vn tw ie kp tl'); put('gun', 1, 'ye ch')
CTY = {k: dict(v) for k, v in cty.items()}
# states not named in the reports of the Cuba vote either voted for it or stayed away, so this one is only an estimate
cest = {c: ({} if 'cub' in CTY[c] or c in ('tw', 'xk', 'va', 'ps', 've') else {'cub': 3}) for c in cty}

# ---------------------------------------------------------------- figures: known positions, from speeches, writings, votes and what they did
FIG = {k: parse(v) for k, v in {
 'marx': 'fre4 usc4', 'engels': 'fre4 usc4', 'lenin': 'fre4 rus4 usc4', 'trotsky': 'fre4 rus4 usc4 spa3 ww23', 'stalin': 'fre4 rus4 spa4 ww24 chn3 kor4 cld4', 'luxemburg': 'fre4 rus3', 'zetkin': 'rus4 fre4', 'kollontai': 'rus4 spa4 ww24',
 'mao': 'fre4 rus4 ww24 chn4 kor4 vie4 cld2 twn4 cub4 ksh1', 'che': 'cub4 vie4 cld4 chn4 kor4', 'castro': 'cub4 vie4 cld4 pal4 kor4 gun2', 'ho': 'vie4 chn4 rus4 ww24 cld4 fre4', 'kimilsung': 'kor4 chn4 cld4 vie4 ww24 cub4', 'hoxha': 'ww24 cld2 pal4 vie4 rus4 spa4', 'tito': 'ww24 spa4 rus4 cld2 vie3 pal3', 'jiangqing': 'chn4 vie4 twn4', 'linbiao': 'chn4 kor4 vie4 twn4', 'haywood': 'rus4 spa4 ww24 usc4',
 'kautsky': 'rus1 fre4', 'bernstein': 'rus1', 'mill': 'usc4', 'burke': 'fre0', 'maistre': 'fre0', 'paine': 'fre4', 'wollstonecraft': 'fre3', 'chambord': 'fre0', 'catherine2': 'fre0', 'pius9': 'fre0', 'tocqueville': 'fre3', 'pobedonostsev': 'fre0', 'maurras': 'fre0 spa0', 'owen': 'fre3', 'bakunin': 'fre4 usc4', 'kropotkin': 'fre4 rus2', 'makhno': 'rus3', 'goldman': 'rus2 spa4', 'faure': 'spa4', 'parsons': 'spa4 usc4',
 'attlee': 'ww24 spa3 kor0 cld0', 'fdr': 'ww24 usc4', 'degaulle': 'ww24 vie2 cld1 cub2', 'adenauer': 'cld0', 'thatcher': 'cld0 vie0', 'reagan': 'cld0 vie0 kor0 cub0 gun1', 'kirkpatrick': 'cld0 cub0', 'rand': 'cld0 rus0 usc4 pal0', 'schlafly': 'cld0 vie0 gun0', 'hayek': 'cld0', 'erhard': 'cld0', 'shachtman': 'vie1 cld1', 'cannon': 'cub4 vie4 usc4', 'cliff': 'kor2 vie4 pal4 cld2', 'mandel': 'cub4 vie4 pal4', 'posadas': 'cub4 vie4 cld4', 'moreno': 'cub4 vie4 pal4', 'marcuse': 'vie4 cub3', 'gramsci': 'rus4 fre4', 'bordiga': 'rus4 ww22', 'pankhurst': 'rus4 spa4', 'lukacs': 'rus4 ww24 vie4', 'berlinguer': 'vie4 spa4 cld2 ww24', 'althusser': 'vie4 rus4',
 'hitler': 'ww20 spa0 rus0', 'mussolini': 'ww20 spa0 rus0', 'primo': 'spa0', 'tojo': 'ww20', 'tiso': 'ww20', 'strasser': 'rus0', 'rockwell': 'ww20 vie0 cld0', 'savitri': 'ww20', 'almirante': 'ww20 cld0 spa0', 'lepen': 'vie0 cld0', 'thiriart': 'ww20 pal4', 'falwell': 'pal0 cld0', 'francis': 'usc0',
 'mlk': 'vie3 usc4', 'day': 'ww22 cub3 vie3 spa2', 'arendt': 'ww24', 'shakur': 'cub4 vie4', 'mandela': 'cub4 pal4', 'sankara': 'cub4 pal4', 'machel': 'cub4 vie4 cld4', 'cabral': 'cub4 vie4', 'nkrumah': 'cub4', 'allende': 'cub4 vie4 spa4', 'cjones': 'kor4 rus4 chn4 ww24', 'fanon': 'ww24', 'khomeini': 'irn4 pal4 cld2', 'shariati': 'pal4 vie4', 'qutb': 'pal4', 'nabhani': 'pal4', 'albanna': 'pal4', 'meir': 'pal0 ww24', 'kahane': 'pal0', 'yosef': 'pal1', 'indira': 'ksh4 vie3 pal4', 'bhutto': 'ksh0', 'savarkar': 'ksh4', 'thichnhathanh': 'vie2', 'saadawi': 'pal4', 'cohen': 'pal3', 'milosevic': 'ww24', 'gandhi': 'ww23',
 'mkhamenei': 'pal4', 'maduro': 'pal4 ukr0 twn4 cub4 irn4', 'corbyn': 'pal4 cub4 spa4 irn2 vie4', 'melenchon': 'pal4 cub4 fre4 twn3 ukr3 irn2', 'polanski': 'pal4 ukr4 gen4', 'mlepen': 'pal1 ukr2', 'weidel': 'ukr1 pal1', 'wagenknecht': 'ukr1 pal3', 'abascal': 'pal0 cub0', 'schlein': 'pal3 ukr4', 'wilders': 'pal0 irn0', 'orban': 'ukr1 pal1', 'bolsonaro': 'pal0 cub0 gun0', 'kirchner': 'pal3 cub3', 'petro': 'pal4 cub4', 'amlo': 'pal3 cub4', 'machado': 'pal0 cub0 irn0 ukr4', 'netanyahu': 'pal0 irn0 ukr2', 'bengvir': 'pal0 irn0', 'eisenkot': 'pal1 irn0', 'imamoglu': 'pal4', 'erdogan': 'pal4 krb0 ukr3', 'rahulg': 'ksh4 pal3', 'imrankhan': 'ksh0 pal4', 'zizek': 'ukr4 pal3', 'varoufakis': 'pal4 ukr2 cub4', 'butler': 'pal4 gen4', 'davis': 'pal4 cub4 vie4', 'klein': 'pal4', 'cwest': 'pal4 cub3', 'thunberg': 'pal4 ukr4 krb4 gen4', 'fukuyama': 'ukr4 twn0 cld0', 'peterson': 'pal0 gen0', 'bannon': 'ukr1 twn0 gen0 gun0', 'musk': 'gen0 gun1', 'dugin': 'ukr0 irn4', 'thiel': 'pal1 twn0', 'popeleo': 'pal3 ukr3', 'piker': 'pal4 cub4', 'pendleton': 'pal4', 'woods': 'pal4 cub4 rus4', 'wolff': 'pal4', 'vance': 'ukr1 pal0 gen0 gun0', 'trump': 'gen0 gun0', 'sanders': 'ukr4 cub3 pal3', 'aoc': 'pal3 ukr4 gen4', 'mamdani': 'pal4', 'farage': 'pal1 gen0', 'badenoch': 'ukr4 pal1 gen0', 'dalailama': '', 'ocalan': '', 'spencer': 'ww21 usc0'}.items()}
# people who lead (or in 2026 led) their state: what the state does on today's conflicts
LEAD = dict(trump='us', carney='ca', sheinbaum='mx', lula='br', milei='ar', kast='cl', espriella='co', kfujimori='pe', delcy='ve', burnham='gb', martin='ie', macron='fr', merz='de', meloni='it', sanchez='es', montenegro='pt', jetten='nl', dewever='be', stocker='at', kristersson='se', store='no', frederiksen='dk', orpo='fi', tusk='pl', babis='cz', ndan='ro', mitsotakis='gr', zelensky='ua', putin='ru', vucic='rs', ialiyev='az', ivanishvili='ge', pashinyan='am', modi='in', shehbaz='pk', trahman='bd', takaichi='jp', leejm='kr', lai='tw', prabowo='id', marcosjr='ph', anwar='my', lwong='sg', anutin='th', tolam='vn', xi='cn', tokayev='kz', albanese='au', luxon='nz', ramaphosa='za', tinubu='ng', ruto='ke', sisi='eg', mkhamenei='ir', kimjongun='kp', diazcanel='cu', bukele='sv', ortega='ni')
NOW = ORDER[:8]
fid = {f['id'] for f in refs['figures']}
assert not (set(FIG) | set(LEAD)) - fid, (set(FIG) | set(LEAD)) - fid
figs = {}
for f in refs['figures']:
    ex = {k: v for k, v in CTY.get(LEAD.get(f['id']), {}).items() if k in NOW}
    ex.update(FIG.get(f['id'], {}))
    ys = [int(y) for y in re.findall(r'\d{3,4}', f['years'])]
    died = ys[1] if len(ys) > 1 else 9999
    est = {k: v for k, v in IDEO[f['base']].items() if died >= START[k] + (8 if k in ('pal', 'cub', 'irn') else 0)}
    bad = [k for k in ex if died < START[k] - 1]
    if bad: print('died before it began:', f['id'], bad); [ex.pop(k) for k in bad]
    figs['f:' + f['id']] = write(ex, est)

# ---------------------------------------------------------------- parties
OWN = {'ua': 'ukr4', 'ru': 'ukr0', 'il': 'pal0 irn0', 'in': 'ksh4', 'pk': 'ksh0', 'az': 'krb0', 'am': 'krb4', 'tr': 'krb0', 'cn': 'twn4', 'vn': '', 'us': '', 'kr': 'kor0'}
PAR = {'il-raam': 'pal4 irn1', 'il-hdsh': 'pal4 irn3', 'il-dems': 'pal2 irn1', 'il-ya': 'pal1 irn0', 'tr-dem': 'krb3', 'tr-akp': 'krb0 pal4', 'tw-dpp': 'twn0', 'tw-kmt': 'twn2 chn0', 'tw-tpp': 'twn1', 'cn-cpc': 'twn4 kor4 vie4 chn4 rus4 ukr2 pal3 cub4 irn3 ksh1', 'kr-dpk': 'kor1', 'vn-cpv': 'vie4 rus4 cub4 pal3 ukr2',
 'us-dem': 'ukr4 twn0 gen4 gun4 usc4', 'us-gop': 'pal0 irn0 gen0 gun0 cub0', 'gb-lab': 'ukr4', 'gb-con': 'ukr4 pal1', 'gb-ref': 'gen0 pal1', 'gb-grn': 'pal4 gen4', 'ie-sf': 'pal4 cub4', 'fr-lfi': 'pal4 cub4 fre4', 'fr-pcf': 'pal4 cub4 fre4 spa4 ukr3 vie4', 'fr-rn': 'pal1', 'de-afd': 'ukr1 gen0', 'de-bsw': 'ukr1 pal3', 'de-linke': 'pal3', 'es-vox': 'pal0 cub0 spa0', 'es-psoe': 'pal4 ukr4 spa4', 'es-smr': 'pal4 spa4', 'es-erc': 'pal4 spa4', 'es-bildu': 'pal4 spa4', 'nl-pvv': 'pal0', 'pt-pcp': 'pal4 cub4 ukr1 spa4', 'gr-kke': 'pal4 cub4 ukr2 rus4', 'be-ptb-pvda': 'pal4 cub4', 'hu-fidesz': 'ukr1 pal1', 'hu-mh': 'ukr1', 'rs-sns': 'ukr2 twn4', 'at-fp': 'ukr1', 'br-pt': 'pal4 cub4', 'br-pl': 'pal0 cub0 gun0', 'br-psol': 'pal4 cub4', 'ar-lla': 'pal0 cub0 irn0', 'ar-pj': 'cub3', 'ar-fit-u': 'pal4 cub4', 'cl-pcch': 'pal4 cub4', 'mx-morena': 'pal3 cub4', 've-psuv': 'cub4 pal4 twn4', 've-vv': 'cub0 pal0', 'co-ph': 'pal4 cub4', 'pe-fp': 'cub0', 'za-anc': 'pal4 cub4 ukr2', 'za-eff': 'pal4 cub4 ukr1', 'za-da': 'ukr4', 'ru-kprf': 'ukr0 rus4 ww24 cld4 cub4 twn4', 'in-bjp': 'ksh4 pal2', 'in-cpi-m': 'ksh3 pal4 cub4 vie4', 'jp-jcp': 'pal3 ukr4 cub4', 'ph-pdp': '', 'my-pn': 'pal4', 'id-pks': 'pal4', 'my-ph': 'pal4',
 'su-cpsu': 'rus4 ww24 cld4 cub4 vie4 spa4 kor4', 'de-nsdap': 'ww20 rus0 spa0', 'it-pnf': 'ww20 rus0 spa0', 'es-fet': 'spa0 ww21', 'cn-kmt-1928': 'chn0 ww24', 'dd-sed': 'cld4 cub4 vie4 rus4 kor4', 'it-pci': 'rus4 spa4 vie4 ww24', 'ir-tudeh': 'rus4 cld4', 'ni-fsln-79': 'cub4 vie4 pal4', 'id-pki': 'chn4 vie4 cub4', 'iq-baath': 'pal4'}
pid = {p['id'] for p in refs['parties']}; assert not set(PAR) - pid, set(PAR) - pid
# parties that had ended before a topic began have no position on it
END = {'de-nsdap': 1945, 'it-pnf': 1943, 'de-spd-1891': 1900, 'gb-lab-1945': 1951, 'cn-kmt-1928': 1949, 'in-inc-1947': 1965, 'mx-pri-1946': 1970, 'za-anc-1955': 1960, 'tr-chp-1923': 1950, 'az-mus-1918': 1920, 'ir-tudeh': 1983, 'es-fet': 1977, 'us-dr': 1824, 'it-pci': 1991, 'dd-sed': 1989, 'ar-pp-1946': 1955, 'id-pki': 1966, 'ot-cup': 1918, 'su-cpsu': 1991, 'ni-fsln-79': 1990, 'iq-baath': 2003}
pars = {}
for p in refs['parties']:
    base = p['base'].split(',')[0].split(':')[0]
    own = {} if p['historical'] else parse(OWN.get(p['iso'].lower(), ''))
    own.update(parse(PAR.get(p['id'], '')))
    est = {k: v for k, v in IDEO[base].items() if END.get(p['id'], 9999) >= START[k]}
    pars['p:' + p['id']] = write(own, est)

out = {'order': ORDER}
out.update({'i:' + ideo[i]['slug']: write(s) for i, s in IDEO.items()})
out.update({'c:' + c: write(CTY[c], cest[c]) for c in cty}); out.update(pars); out.update(figs)
(D / 'stances.json').write_text(json.dumps(out, indent=0))
known = lambda pre: sum(ch.isdigit() for k, s in out.items() if k.startswith(pre) for ch in s)
print({p: (sum(k.startswith(p) for k in out), known(p)) for p in ('i:', 'c:', 'p:', 'f:')})
