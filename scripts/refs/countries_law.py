"""Countries scored on LAW ONLY (user decision, Dec 2026): the constitution and laws in force, not how
governments behave in practice.

This layer rewrites countries.C:
- base ideology = the principles the constitution itself declares (not the governing party);
- regime type = the system the constitution sets up (e.g. a presidential republic with multi-party elections
  counts as such even where elections are not competitive in practice);
- death penalty = what the law allows (a moratorium only counts if it is binding in law);
- censorship, emergency and 'extremism' laws still count, because they are laws.
"""
from countries import C as PRACTICE

# constitutional families -> base ideology blend
LIBDEM = 'I015:.35,I005:.35,I113:.15,I002:.15'     # liberal-democratic constitution with a social-state clause
PRESID = 'I005:.4,I015:.3,I002:.3'                # presidential liberal-democratic constitution
STRONG = 'I029:.4,I005:.3,I015:.3'                # secular republic with a dominant presidency
PARLMON = 'I026:.5,I015:.25,I005:.25'             # parliamentary monarchy
EXECMON = 'I025:.6,I005:.4'                       # monarch governs alongside an elected parliament
ABSMON = 'I023'
JUNTA = 'I029'

BASE = {  # constitutions that declare a specific ideology or religion
    'US': 'I001:.6,I005:.4', 'CN': 'I051', 'VN': 'I051', 'LA': 'I051', 'CU': 'I051', 'KP': 'I059',
    'IR': 'I124', 'AF': 'I126:.6,I123:.4', 'SA': 'I023:.5,I126:.5', 'BN': 'I023:.5,I126:.5', 'QA': 'I023:.6,I122:.4',
    'AE': 'I023:.6,I122:.4', 'OM': 'I023:.6,I121:.4', 'KW': 'I023:.6,I122:.4', 'SZ': 'I023', 'BH': 'I025:.5,I122:.5',
    'JO': 'I025:.5,I122:.5', 'MA': 'I025:.5,I122:.5', 'PK': 'I122:.6,I005:.4', 'MR': 'I122:.7,I029:.3',
    'MV': 'I122:.6,I005:.4', 'EG': 'I122:.4,I029:.3,I015:.3', 'IQ': 'I122:.5,I005:.5', 'SY': 'I122:.5,I029:.5',
    'LY': 'I121:.6,I029:.4', 'TN': 'I029:.5,I121:.5', 'DZ': 'I015:.4,I121:.3,I029:.3', 'YE': 'I122:.5,I029:.5',
    'SD': 'I029:.6,I122:.4', 'SO': 'I122:.6,I005:.4', 'KM': 'I122:.5,I005:.5', 'MY': 'I122:.5,I005:.5',
    'ID': 'I005:.4,I015:.3,I122:.3', 'IL': 'I005:.4,I129:.3,I015:.3', 'PS': 'I121:.5,I015:.5', 'LB': 'I005:.6,I122:.4',
    'TR': 'I034:.5,I005:.3,I015:.2', 'AZ': 'I005:.5,I015:.3,I034:.2', 'RU': 'I005:.3,I015:.3,I034:.4',
    'BY': 'I015:.5,I005:.3,I034:.2', 'IN': 'I015:.4,I002:.3,I005:.3', 'PT': 'I015:.6,I005:.4',
    'BD': 'I015:.4,I122:.3,I034:.3', 'LK': 'I015:.5,I135:.3,I042:.2', 'NP': 'I015:.6,I042:.4', 'BT': 'I025:.5,I135:.3,I015:.2',
    'MM': 'I029:.6,I135:.4', 'TH': 'I025:.5,I005:.5', 'KH': 'I026:.5,I135:.2,I005:.3', 'TZ': 'I045:.5,I015:.5',
    'GY': 'I015:.5,I046:.5', 'VE': 'I042:.5,I015:.5', 'BO': 'I042:.4,I015:.6', 'EC': 'I015:.6,I042:.4',
    'NI': 'I042:.4,I029:.6', 'ER': 'I029', 'GE': 'I005:.6,I015:.4', 'AM': 'I005:.6,I015:.4', 'VA': 'I114',
    'DE': 'I004:.4,I015:.3,I113:.3', 'GB': PARLMON, 'CH': 'I005:.5,I017:.3,I004:.2', 'IE': 'I113:.4,I015:.3,I005:.3',
    'MT': 'I113:.4,I015:.6', 'PL': 'I113:.4,I015:.3,I005:.3', 'HU': 'I113:.5,I034:.5', 'MX': 'I015:.6,I005:.4',
}

# legal regime type, where it differs from the practice-based coding
REG = {}
for iso in 'RU BY AZ KZ UZ TM TJ KG TR EG DZ TN VE NI SV RW BI CG CM CF TD GQ TZ UG ZW DJ SO SS GN TG KM GA SY LY PS CI'.split():
    REG[iso] = 'pres'
for iso in 'SG GE RS MV HT ET CD BJ PK KH ZM MW SL GM MZ AO LS KE NG IQ LB MY ID PH TH BD LK NP'.split():
    REG[iso] = 'flaw'
for iso in 'ML BF NE GW MG SD YE ER'.split():
    REG[iso] = 'mil'
REG['MM'] = 'hyb'           # 2008 constitution reserves a quarter of seats for the military
REG['KW'] = 'emir'          # parliament suspended by decree (2024)
REG['QA'] = 'emir'          # elections to the Shura abolished by the 2024 amendments
for iso in 'JO MA BH'.split():
    REG[iso] = 'hyb'        # monarch governs; elected lower house

# death penalty in law: 0 abolished, 1 suspended by binding law or court ruling, 2 in the law
DP1 = {'RU', 'TJ', 'IL'}
DP0_KEEP = True

# censorship and 'extremism' laws (2 = broad legal restrictions on media and speech)
CEN2 = set('RU BY AZ TM TJ UZ VE NI EG CN VN LA CU KP IR SA AE QA BH OM KW BN SY ER AF TR'.split())


def legal_note(f, iso):
    reg, mon, fed = f.get('reg'), f.get('mon', 0), f.get('fed', 0)
    form = {0: 'unitary', 1: 'unitary (with autonomies)', 2: 'federal'}[fed]
    if reg == 'one': return f'{form.capitalize()} socialist state led by one party'
    if reg in ('mon', 'emir'): return f'{form.capitalize()} absolute monarchy'
    if reg == 'theo': return 'Islamic state ruled by clergy' if iso != 'AF' else 'Islamic emirate ruled by decree (no constitution)'
    if reg == 'mil': return 'Military or transitional rule by charter'
    if mon >= 2: return f'{form.capitalize()} monarchy where the monarch governs'
    if mon == 1: return f'{form.capitalize()} parliamentary monarchy'
    if reg == 'pres': return f'{form.capitalize()} republic with a dominant presidency'
    if reg == 'hyb': return f'{form.capitalize()} republic with reserved powers'
    return f'{form.capitalize()} democratic republic'


def law_only():
    out = {}
    for iso, (name, base, facts, ov, note) in PRACTICE.items():
        f = facts + ''
        if iso in REG: f += f' reg={REG[iso]}'
        toks = dict(t.split('=') for t in f.split())
        # death penalty: recode to what the law says
        dp = int(toks.get('dp', 0))
        if dp == 1: dp = 1 if iso in DP1 else 2
        f += f' dp={dp}'
        if iso in CEN2: f += ' cen=2'
        reg = REG.get(iso, toks.get('reg'))
        mon = int(toks.get('mon', 0))
        b = BASE.get(iso)
        if not b:
            b = {'one': 'I051', 'mon': ABSMON, 'emir': ABSMON, 'mil': JUNTA, 'pres': STRONG}.get(reg)
            if not b: b = PARLMON if mon == 1 else EXECMON if mon >= 2 else (LIBDEM if PRACTICE[iso][2].startswith('reg=dem') and 'sov=2' in PRACTICE[iso][2] else PRESID)
        # practice-based hand overrides are dropped, except those that restate a law
        keep = {k: v for k, v in ov.items() if iso in ('SV', 'EC', 'AR', 'ZA', 'IL', 'PS', 'UA', 'ER', 'AF', 'TH', 'RU')}
        if iso == 'ER': keep = {}
        out[iso] = (name, b, f, keep, legal_note(dict((k, int(v) if v.lstrip('-').isdigit() else v) for k, v in (t.split('=') for t in f.split())), iso))
    return out


# Where the constitution and actual rule are far apart, the country is scored on practice instead,
# read from a Marxist-Leninist perspective (user decision): these are capitalist states run by a
# narrow ruling group that holds power whatever the constitution says, so the state is scored as
# serving that group and its owners of capital.
PRACTICE_ML = set('RU BY AZ KZ UZ TM TJ KG TR EG TN SV RW BI CG CM CF TD GQ UG ZW DJ TG SS KH SG'.split())


def practice_ml(iso):
    name, base, facts, ov, note = PRACTICE[iso]
    ov = dict(ov)
    ov.update({'2b.R3': 1, '19.3': -1, '18.1': 1, '18.6': 2, '18.7': -2})
    return (name, base, facts + ' cen=2', ov, 'Scored on practice: constitution and actual rule diverge')


C = law_only()
for _iso in PRACTICE_ML:
    C[_iso] = practice_ml(_iso)

